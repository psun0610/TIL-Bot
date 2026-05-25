import simpleGit from 'simple-git'

const IMPORTANT_KEYWORDS = [
    'src/',
    'app/',
    'components/',
    'hooks/',
    'store/',
    'utils/',
    'features/',
    'pages/',
]

const IGNORE_PATTERNS = [
    'package-lock.json',
    'pnpm-lock.yaml',
    '.next/',
    'dist/',
    'build/',
    'coverage/',
    '.png',
    '.jpg',
    '.jpeg',
    '.svg',
]

const isIgnored = (file: string) => {
    return IGNORE_PATTERNS.some(pattern => file.includes(pattern))
}

const isImportant = (file: string) => {
    return IMPORTANT_KEYWORDS.some(keyword => file.includes(keyword))
}

export const getTodayWork = async (projectPath: string) => {
    const git = simpleGit(projectPath)

    const commitsRaw = await git.raw([
        'log',
        '--since=00:00',
        '--pretty=format:%H',
        '--no-merges',
    ])

    const hashes = commitsRaw.split('\n').filter(Boolean)

    if (hashes.length === 0) {
        return null
    }

    let result = ''

    for (const hash of hashes) {
        const message = await git.raw(['log', '-1', '--pretty=format:%s', hash])

        // 변경 파일 목록
        const filesRaw = await git.raw([
            'show',
            '--name-only',
            '--pretty=format:',
            hash,
        ])

        const files = filesRaw
            .split('\n')
            .filter(Boolean)
            .filter(file => !isIgnored(file))

        const importantFiles = files.filter(isImportant)

        result += `
==================================================
COMMIT: ${message}
HASH: ${hash}
==================================================

변경 파일:
${files.map(f => `- ${f}`).join('\n')}

`

        // 중요한 파일만 patch 포함
        for (const file of importantFiles) {
            const patch = await git.raw(['diff', `${hash}~1`, hash, '--', file])

            // 너무 긴 patch 자르기
            const limitedPatch =
                patch.length > 4000 ? patch.slice(0, 4000) : patch

            result += `
------------------------------
FILE: ${file}
------------------------------

${limitedPatch}

`
        }
    }

    // 최종 전체 길이 제한
    return result.slice(0, 30000)
}
