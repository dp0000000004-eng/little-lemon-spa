import { useEffect, useRef, useState } from 'react'
import styles from './SearchBar.module.css'

const SearchBar = ({ apiUrl, onResults, onError, onLoading, placeholder = 'Search menu items...' }) => {
    const [query, setQuery] = useState('')
    const firstRender = useRef(true)
    const onResultsRef = useRef(onResults)
    const onErrorRef = useRef(onError)
    const onLoadingRef = useRef(onLoading)

    useEffect(() => {
        onResultsRef.current = onResults
        onErrorRef.current = onError
        onLoadingRef.current = onLoading
    }, [onResults, onError, onLoading])

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false
            return undefined
        }

        const controller = new AbortController()
        const fetchResults = async () => {
            onLoadingRef.current?.(true)
            try {
                const url = new URL(apiUrl, window.location.origin)
                url.searchParams.set('q', query)

                const response = await fetch(url.toString(), { signal: controller.signal })
                if (!response.ok) {
                    throw new Error(`Search request failed (${response.status})`)
                }

                onResultsRef.current?.(await response.json())
            } catch (requestError) {
                if (requestError.name !== 'AbortError') {
                    onErrorRef.current?.(requestError.message || 'Unable to search.')
                }
            } finally {
                if (!controller.signal.aborted) onLoadingRef.current?.(false)
            }
        }

        fetchResults()
        return () => controller.abort()
    }, [apiUrl, query])

    return (
        <label className={styles.search}>
            <span className={styles.icon} aria-hidden="true">⌕</span>
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
            />
        </label>
    )
}

export default SearchBar
