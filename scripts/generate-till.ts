import dotenv from 'dotenv'
dotenv.config()

import fs from 'fs'
import path from 'path'

import { OpenAI } from 'openai'

import { getTodayWork } from './get-today-work'
import { saveToObsidian } from './save-obsidian'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

const main = async () => {
    const projectPath = process.env.PROJECT_PATH!

    const obsidianPath = process.env.OBSIDIAN_PATH!

    console.log('오늘 작업 내역 수집 중...')

    const workLog = await getTodayWork(projectPath)

    if (!workLog) {
        console.log('오늘 commit이 없습니다.')
        return
    }

    const promptPath = path.join(process.cwd(), 'prompts', 'til.txt')

    const promptTemplate = fs.readFileSync(promptPath, 'utf-8')

    const finalPrompt = `
${promptTemplate}

오늘 작업 commit 및 diff:

${workLog}
`

    console.log('AI가 TIL 생성 중...')

    const response = await openai.chat.completions.create({
        model: 'gpt-5.5',
        messages: [
            {
                role: 'user',
                content: finalPrompt,
            },
        ],
    })

    const content = response.choices[0].message.content

    if (!content) {
        throw new Error('TIL 생성 실패')
    }

    const savedPath = saveToObsidian(obsidianPath, content)

    console.log(`
TIL 저장 완료
${savedPath}
`)
}

main()
