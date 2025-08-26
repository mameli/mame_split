-- Schedule the recurring expenses job to run every 5 minutes
SELECT cron.schedule(
  'recurring-expenses-5m',
  '*/5 * * * *',
  $$SELECT run_recurring_rules();$$
);