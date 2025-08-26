import { test, expect } from '@playwright/test'

test('should navigate to the login page', async ({ page }) => {
  await page.goto('/login')
  await expect(page).toHaveTitle(/MameSplit/)
  await expect(page.getByText('Sign in to MameSplit')).toBeVisible()
})

test('should have GitHub login button', async ({ page }) => {
  await page.goto('/login')
  const githubButton = page.getByText('Continue with GitHub')
  await expect(githubButton).toBeVisible()
})