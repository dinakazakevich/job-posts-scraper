import { chromium, Page, Request, Response } from 'playwright';

interface JobPost {
  id: number
  title: string
  company: string
  link: string
  archived: boolean
}

async function archiveNotFoundJobs(): Promise<void> {
  const browser = await chromium.launch()
  const page: Page = await browser.newPage()
  try {
    // Fetch job posts via API 
    const apiResponse = await fetch('http://localhost:3000/api/jobs')
    if (!apiResponse.ok) {
      throw new Error(`Failed to fetch job posts: ${apiResponse.status}`)
    }
    const jobPosts: JobPost[] = await apiResponse.json()
    const notFoundKeywords: string[] = [
      'page not found',
      'job no longer available',
      'this job has been filled',
      'we could not find the page you were looking for'
    ]
    
    for (const job of jobPosts) {
      if (job.archived) {
        console.log(`Skipping already achived job: ${job.title}`)
      }

      console.log(`Checking job: ${job.title} - ${job.link}`)
      let isBroken = false; 

      try {
        const pageResponse: Response | null = await page.goto(job.link, {waitUntil: 'domcontentloaded', timeout: 30000})

        if (!pageResponse || pageResponse.status()>=400 || pageResponse.status() === 0) {
          console.log(`  -> HTTP Error: ${pageResponse?.status() || 'No response'} - Archiving.`)
          isBroken = true
        } else {
          const pageContent: string = (await page.textContent('body')) || ''
          const lowerCaseContent: string = pageContent.toLowerCase()
          for (const keyword of notFoundKeywords) {
            if (lowerCaseContent.includes(keyword)) {
              console.log(`  -> Found "${keyword}" on page. Archiving.`)
              isBroken = true
              break
            }
          }
        }

      } catch (error: any) {
        console.error(`  -> Navigation error for ${job.link}: ${error.message}. Archiving.`)
        isBroken = true; 
      }

      if (isBroken) {
        try {
          const archivedApiUrl = ``
        }
      }
    }

  } catch (error: any) {
    console.error('An error occurred during the process')
  } finally {
    await browser.close();
  }
}