-- Create group_balances view
CREATE OR REPLACE VIEW group_balances AS
SELECT 
  group_id,
  user_id,
  COALESCE(paid.amount, 0) - COALESCE(owed.amount, 0) - COALESCE(sent.amount, 0) + COALESCE(received.amount, 0) AS balance
FROM (
  SELECT DISTINCT group_id, user_id
  FROM group_members
) AS members
LEFT JOIN (
  -- Total amount paid by user
  SELECT 
    e.group_id,
    e.payer_id AS user_id,
    SUM(e.amount) AS amount
  FROM expenses e
  GROUP BY e.group_id, e.payer_id
) AS paid ON members.group_id = paid.group_id AND members.user_id = paid.user_id
LEFT JOIN (
  -- Total amount owed by user
  SELECT 
    e.group_id,
    es.user_id,
    SUM(es.share) AS amount
  FROM expenses e
  JOIN expense_splits es ON e.id = es.expense_id
  GROUP BY e.group_id, es.user_id
) AS owed ON members.group_id = owed.group_id AND members.user_id = owed.user_id
LEFT JOIN (
  -- Total amount sent by user in settlements
  SELECT 
    s.group_id,
    s.from_user AS user_id,
    SUM(s.amount) AS amount
  FROM settlements s
  GROUP BY s.group_id, s.from_user
) AS sent ON members.group_id = sent.group_id AND members.user_id = sent.user_id
LEFT JOIN (
  -- Total amount received by user in settlements
  SELECT 
    s.group_id,
    s.to_user AS user_id,
    SUM(s.amount) AS amount
  FROM settlements s
  GROUP BY s.group_id, s.to_user
) AS received ON members.group_id = received.group_id AND members.user_id = received.user_id;