-- Function to compute next run timestamp for a recurring rule
CREATE OR REPLACE FUNCTION rec_next_run(rule recurring_rules)
RETURNS TIMESTAMPTZ AS $$
DECLARE
  next_ts TIMESTAMPTZ;
  target_date DATE;
BEGIN
  -- If this is the first run, use start_date
  IF rule.last_run IS NULL THEN
    target_date := rule.start_date;
  ELSE
    -- Calculate next occurrence based on frequency
    CASE rule.frequency
      WHEN 'daily' THEN
        target_date := (rule.last_run AT TIME ZONE rule.timezone)::DATE + INTERVAL '1 day';
      WHEN 'weekly' THEN
        target_date := (rule.last_run AT TIME ZONE rule.timezone)::DATE + INTERVAL '1 week';
      WHEN 'monthly' THEN
        target_date := (rule.last_run AT TIME ZONE rule.timezone)::DATE + INTERVAL '1 month';
    END CASE;
  END IF;

  -- Adjust for specific day of month if set
  IF rule.day_of_month IS NOT NULL THEN
    -- Handle last day of month (-1)
    IF rule.day_of_month = -1 THEN
      target_date := (DATE_TRUNC('month', target_date) + INTERVAL '1 month' - INTERVAL '1 day')::DATE;
    ELSE
      -- Set to specific day, but clamp to last day of month if necessary
      target_date := LEAST(
        target_date + (rule.day_of_month - EXTRACT(DAY FROM target_date)) * INTERVAL '1 day',
        (DATE_TRUNC('month', target_date) + INTERVAL '1 month' - INTERVAL '1 day')::DATE
      )::DATE;
    END IF;
  END IF;

  -- Adjust for specific weekday if set (only for weekly frequency)
  IF rule.frequency = 'weekly' AND rule.weekday IS NOT NULL THEN
    target_date := target_date + ((rule.weekday - EXTRACT(DOW FROM target_date) + 7) % 7) * INTERVAL '1 day';
  END IF;

  -- Combine date with time and timezone
  RETURN (target_date::TEXT || ' ' || rule.at_time::TEXT)::TIMESTAMP AT TIME ZONE rule.timezone;
END;
$$ LANGUAGE plpgsql;

-- Function to compute period key for a timestamp and rule
CREATE OR REPLACE FUNCTION rec_period_key(rule recurring_rules, t TIMESTAMPTZ)
RETURNS TEXT AS $$
BEGIN
  CASE rule.frequency
    WHEN 'daily' THEN
      RETURN TO_CHAR(t AT TIME ZONE rule.timezone, 'YYYY-MM-DD');
    WHEN 'weekly' THEN
      RETURN TO_CHAR(t AT TIME ZONE rule.timezone, 'IYYY-IW'); -- ISO week
    WHEN 'monthly' THEN
      RETURN TO_CHAR(t AT TIME ZONE rule.timezone, 'YYYY-MM');
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to run recurring rules
CREATE OR REPLACE FUNCTION run_recurring_rules()
RETURNS VOID AS $$
DECLARE
  rule RECORD;
  period_key TEXT;
  expense_id UUID;
  member_count INTEGER;
  equal_share NUMERIC(12,2);
  shares JSONB;
  share_record RECORD;
  total_shares NUMERIC(12,2) := 0;
BEGIN
  -- Process each eligible rule
  FOR rule IN
    SELECT * FROM recurring_rules
    WHERE next_run <= NOW()
    AND (end_date IS NULL OR (next_run AT TIME ZONE timezone)::DATE <= end_date)
  LOOP
    -- Compute period key
    period_key := rec_period_key(rule, rule.next_run);
    
    -- Insert into recurring_runs (skip if already exists due to unique constraint)
    BEGIN
      INSERT INTO recurring_runs (rule_id, period_key)
      VALUES (rule.id, period_key);
    EXCEPTION WHEN unique_violation THEN
      -- Skip if already processed for this period
      CONTINUE;
    END;
    
    -- Create expense and splits
    INSERT INTO expenses (group_id, payer_id, description, amount, currency)
    VALUES (rule.group_id, rule.payer_id, rule.description, rule.amount, rule.currency)
    RETURNING id INTO expense_id;
    
    -- Create splits based on split_mode
    IF rule.split_mode = 'equal' THEN
      -- Get member count
      SELECT COUNT(*) INTO member_count
      FROM group_members
      WHERE group_id = rule.group_id;
      
      -- Calculate equal share (rounded to 2 decimal places)
      equal_share := ROUND(rule.amount / member_count, 2);
      
      -- Insert equal splits for all members
      INSERT INTO expense_splits (expense_id, user_id, share)
      SELECT expense_id, user_id, equal_share
      FROM group_members
      WHERE group_id = rule.group_id;
      
      -- Adjust for rounding differences (add/subtract difference to/from payer)
      UPDATE expense_splits
      SET share = share + (rule.amount - (equal_share * member_count))
      WHERE expense_id = expense_id AND user_id = rule.payer_id;
      
    ELSIF rule.split_mode = 'custom' THEN
      -- Parse shares JSON
      shares := rule.shares_json::JSONB;
      total_shares := 0;
      
      -- Validate and insert custom splits
      FOR share_record IN
        SELECT key AS user_id, value::NUMERIC(12,2) AS share
        FROM jsonb_each_text(shares)
      LOOP
        -- Validate that user is a member of the group
        IF EXISTS (SELECT 1 FROM group_members WHERE group_id = rule.group_id AND user_id = share_record.user_id::UUID) THEN
          INSERT INTO expense_splits (expense_id, user_id, share)
          VALUES (expense_id, share_record.user_id::UUID, share_record.share);
          
          total_shares := total_shares + share_record.share;
        END IF;
      END LOOP;
      
      -- Validate that total shares equals amount
      IF total_shares != rule.amount THEN
        -- Delete the expense and splits if validation fails
        DELETE FROM expense_splits WHERE expense_id = expense_id;
        DELETE FROM expenses WHERE id = expense_id;
        RAISE EXCEPTION 'Total shares (%) does not equal amount (%) for rule %', total_shares, rule.amount, rule.id;
      END IF;
    END IF;
    
    -- Update recurring_runs with expense_id
    UPDATE recurring_runs
    SET expense_id = expense_id
    WHERE rule_id = rule.id AND period_key = period_key;
    
    -- Update rule: last_run=next_run, next_run=rec_next_run(rule)
    UPDATE recurring_rules
    SET last_run = rule.next_run,
        next_run = rec_next_run(recurring_rules)
    WHERE id = rule.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql;