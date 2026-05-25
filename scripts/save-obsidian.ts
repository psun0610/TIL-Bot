import fs from 'fs'
import path from 'path'
import dayjs from 'dayjs'

export const saveToObsidian = (obsidianPath: string, content: string) => {
    const year = dayjs().format('YYYY')
    const month = dayjs().format('MM')
    const date = dayjs().format('YYYY-MM-DD')

    const dir = path.join(obsidianPath, year, month)

    fs.mkdirSync(dir, {
        recursive: true,
    })

    const filePath = path.join(dir, `${date}.md`)

    fs.writeFileSync(filePath, content)

    return filePath
}
