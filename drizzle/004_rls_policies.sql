-- Enable RLS on all tables
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_runs ENABLE ROW LEVEL SECURITY;

-- Policies for groups
CREATE POLICY "Users can view their groups" ON groups
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = groups.id
    AND group_members.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create groups" ON groups
FOR INSERT WITH CHECK (created_by = auth.uid());

CREATE POLICY "Group admins can update groups" ON groups
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = groups.id
    AND group_members.user_id = auth.uid()
    AND group_members.role = 'admin'
  )
);

-- Policies for group_members
CREATE POLICY "Users can view group members" ON group_members
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members gm2
    WHERE gm2.group_id = group_members.group_id
    AND gm2.user_id = auth.uid()
  )
);

CREATE POLICY "Group admins can add members" ON group_members
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM group_members gm2
    WHERE gm2.group_id = group_members.group_id
    AND gm2.user_id = auth.uid()
    AND gm2.role = 'admin'
  )
);

CREATE POLICY "Group admins can remove members" ON group_members
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM group_members gm2
    WHERE gm2.group_id = group_members.group_id
    AND gm2.user_id = auth.uid()
    AND gm2.role = 'admin'
  )
);

-- Policies for expenses
CREATE POLICY "Users can view group expenses" ON expenses
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = expenses.group_id
    AND group_members.user_id = auth.uid()
  )
);

CREATE POLICY "Group members can create expenses" ON expenses
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = expenses.group_id
    AND group_members.user_id = auth.uid()
  )
);

-- Policies for expense_splits
CREATE POLICY "Users can view expense splits" ON expense_splits
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = (
      SELECT group_id FROM expenses WHERE id = expense_splits.expense_id
    )
    AND group_members.user_id = auth.uid()
  )
);

-- Policies for settlements
CREATE POLICY "Users can view group settlements" ON settlements
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = settlements.group_id
    AND group_members.user_id = auth.uid()
  )
);

CREATE POLICY "Group members can create settlements" ON settlements
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = settlements.group_id
    AND group_members.user_id = auth.uid()
  )
);

-- Policies for recurring_rules
CREATE POLICY "Users can view group recurring rules" ON recurring_rules
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = recurring_rules.group_id
    AND group_members.user_id = auth.uid()
  )
);

CREATE POLICY "Group members can create recurring rules" ON recurring_rules
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = recurring_rules.group_id
    AND group_members.user_id = auth.uid()
  )
);

CREATE POLICY "Group members can update their recurring rules" ON recurring_rules
FOR UPDATE USING (
  payer_id = auth.uid()
);

-- Policies for recurring_runs
CREATE POLICY "Users can view group recurring runs" ON recurring_runs
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members
    WHERE group_members.group_id = (
      SELECT group_id FROM recurring_rules WHERE id = recurring_runs.rule_id
    )
    AND group_members.user_id = auth.uid()
  )
);