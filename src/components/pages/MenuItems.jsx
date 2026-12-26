
import { useEffect, useState } from 'react'
import styles from './MenuItems.module.css'

const API_URL = '/api/menu-items/'

const Menu = () => {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        const fetchMenuItems = async () => {
            try {
                const response = await fetch(API_URL, { signal: controller.signal })

                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`)
                }

                const data = await response.json()
                setItems(Array.isArray(data) ? data : data.items || data.results || [])
            } catch (requestError) {
                if (requestError.name !== 'AbortError') {
                    setError(requestError.message || 'Unable to load menu items.')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        fetchMenuItems()
        return () => controller.abort()
    }, [])

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '—'
        return `$${Number(price).toFixed(2)}`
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
            </section>

            {loading && <p className={styles.status}>Loading menu items...</p>}
            {error && <p className={styles.error} role="alert">{error}</p>}

            {!loading && !error && (
                <div className={styles.grid}>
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

            {!loading && !error && items.length === 0 && (
                <p className={styles.status}>No menu items are available.</p>
            )}
        </main>
    )
}

export default Menu