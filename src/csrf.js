export const getCsrfCookie = (name = 'csrftoken') => {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`))

    return match ? decodeURIComponent(match.slice(name.length + 1)) : ''
}

export const ensureCsrfToken = async (csrfUrl) => {
    let token = getCsrfCookie()
    if (token) return token

    await fetch(csrfUrl, {
        credentials: 'include',
        headers: { Accept: 'application/json' },
    }).catch(() => undefined)

    token = getCsrfCookie()
    return token
}
