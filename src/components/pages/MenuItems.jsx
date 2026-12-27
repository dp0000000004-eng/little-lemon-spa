import { useEffect, useState } from 'react'
import styles from './MenuItems.module.css'
import SearchBar from '../SearchBar.jsx'
import LoadingSkeleton from '../LoadingSkeleton.jsx'
import ApiNotice from '../ApiNotice.jsx'

const API_URL = import.meta.env.VITE_MENU_API_URL || '/api/menu-items/'

const getCollection = (data, keys) => {
    if (Array.isArray(data)) return data
    for (const key of keys) {
        if (Array.isArray(data?.[key])) return data[key]
    }
    return []
}

const Menu = () => {
    const [items, setItems] = useState([])
    const [initialLoading, setInitialLoading] = useState(true)
    const [searching, setSearching] = useState(false)
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        const fetchMenuItems = async () => {
            try {
                const response = await fetch(API_URL, { signal: controller.signal })

                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`)
                }

                const data = await response.json()
                setItems(getCollection(data, ['items', 'results']))
            } catch (requestError) {
                if (requestError.name !== 'AbortError') {
                    setError(requestError.message || 'Unable to load menu items.')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setInitialLoading(false)
                }
            }
        }

        fetchMenuItems()
        return () => controller.abort()
    }, [reloadKey])

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '—'
        return `₹${Number(price).toFixed(2)}`
    }

    const getCategoryName = (category) => {
        if (typeof category === 'string') return category
        return category?.title || category?.name || 'Uncategorized'
    }

    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <p className={styles.eyebrow}>Little Lemon</p>
                <h1>Our Menu</h1>
                <SearchBar
                    apiUrl={API_URL}
                    onResults={(data) => {
                        setError('')
                        setItems(getCollection(data, ['items', 'results']))
                    }}
                    onError={setError}
                    onLoading={setSearching}
                />
            </section>

            {initialLoading && <LoadingSkeleton />}
            {error && <ApiNotice message={error} onRetry={() => {
                setError('')
                setInitialLoading(true)
                setReloadKey((key) => key + 1)
            }} />}

            {!initialLoading && !error && (
                <div className={`${styles.grid} ${searching ? styles.searching : ''}`} aria-busy={searching}>
                    {items.map((item) => (
                        <article className={styles.card} key={item.id}>
                            <div className={styles.cardTop}>
                                <span className={styles.category}>{getCategoryName(item.category)}</span>
                                <span className={styles.stock}>{item.stock} in stock</span>
                            </div>
                           {item.title ? <h2>{item.title} </h2> : <h2>Item list #{item.id}</h2>}
                            <div className={styles.prices}>
                                <div>
                                    <span>Price</span>
                                    <strong>{formatPrice(item.price)}</strong>
                                </div>
                                <div>
                                    <span>After tax</span>
                                    <strong>{formatPrice(item.price_after_task)}</strong>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {!initialLoading && !error && items.length === 0 && (
                <p className={styles.status}>No menu items are available.</p>
            )}
        </main>
    )
}

export default Menu