import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'tests/e2e',use:{baseURL:process.env.TEST_BASE_URL??'http://localhost:5174',channel:'msedge'},workers:1,reporter:'list'});
