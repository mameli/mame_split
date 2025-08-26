import { test as setup } from '@playwright/test'

setup('authenticate', async ({ page }) => {
  // Perform authentication steps
  await page.goto('/login')
  // Add your authentication steps here
  // For example:
  // await page.getByRole('button', { name: 'Continue with GitHub' }).click()
  // await page.waitForURL('/groups')
  
  // Save storage state
  await page.context().storageState({ path: 'playwright/.auth/user.json' })
})