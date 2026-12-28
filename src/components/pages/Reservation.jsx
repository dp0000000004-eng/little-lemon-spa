import { useEffect, useMemo, useState } from 'react'
import styles from './Reservation.module.css'
import SearchBar from '../SearchBar.jsx'
import LoadingSkeleton from '../LoadingSkeleton.jsx'
import ApiNotice from '../ApiNotice.jsx'
import { ensureCsrfToken } from '../../csrf.js'

const MENU_API_URL = '/api/menu-items/'
const TABLES_API_URL = '/api/menu-items/'
const API_URL =  'api/reservation-api-post/'

const getCollection = (data, keys) => {
    if (Array.isArray(data)) return data
    for (const key of keys) {
        if (Array.isArray(data?.[key])) return data[key]
    }
    return []
}

const Reservation = () => {
    const [menuItems, setMenuItems] = useState([])
    const [freeTables, setFreeTables] = useState([])
    const [cart, setCart] = useState({})
    const [username, setUsername] = useState('')
    const [tableNo, setTableNo] = useState('')
    const [initialLoading, setInitialLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        const load = async () => {
            try {
                const [menuResponse, tablesResponse] = await Promise.all([
                    fetch(MENU_API_URL, { signal: controller.signal }),
                    fetch(TABLES_API_URL, { signal: controller.signal }),
                ])

                if (!menuResponse.ok) throw new Error(`Menu request failed (${menuResponse.status})`)
                if (!tablesResponse.ok) throw new Error(`Table request failed (${tablesResponse.status})`)

                const [menuData, tableData] = await Promise.all([
                    menuResponse.json(),
                    tablesResponse.json(),
                ])

                setMenuItems(getCollection(menuData, ['items', 'results']))
                setFreeTables(getCollection(tableData, ['free_tables', 'tables', 'results']))
            } catch (requestError) {
                if (requestError.name !== 'AbortError') {
                    setError(requestError.message || 'Unable to load reservation data.')
                }
            } finally {
                if (!controller.signal.aborted) setInitialLoading(false)
            }
        }

        load()
        return () => controller.abort()
    }, [])

    const setQuantity = (item, quantity) => {
        const nextQuantity = Math.min(10, Math.max(0, Number(quantity) || 0))
        setCart((current) => {
            const next = { ...current }
            if (nextQuantity === 0) delete next[item.id]
            else next[item.id] = { item, quantity: nextQuantity }
            return next
        })
    }

    const orders = useMemo(() => (
        Object.values(cart).map(({ item, quantity }) => ({
            item_id: item.id,
            title: item.title,
            quantity: quantity,
            price_each: Number(item.price_after_task),
        }))
    ), [cart])

    const total = useMemo(
        () => orders.reduce((sum, order) => sum + (order.quantity * order.price_each), 0),
        [orders],
    )

    const submitReservation = async (event) => {
        event.preventDefault()
        setError('')
        setSuccess('')

        if (!username.trim()) {
            setError('Please enter a username.')
            return
        }
        if (!tableNo) {
            setError('Please choose a free table.')
            return
        }
        if (orders.length === 0) {
            setError('Please add at least one menu item.')
            return
        }

        setSubmitting(true)
        try {
            const formData = new URLSearchParams()
            formData.append('menuList', JSON.stringify({ orders }))
            formData.append('username', username.trim())
            formData.append('table-no', tableNo)
            formData.append('total_bill', total.toFixed(2))

            const csrfToken = await ensureCsrfToken(API_URL)
            const response = await fetch(API_URL, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    ...(csrfToken ? { 'X-CSRFToken': csrfToken } : {}),
                },
                body: formData,
            })
            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(data.detail || data.error || `Reservation failed (${response.status})`)
            }

            setSuccess(data.message || 'Reservation submitted successfully.')
        } catch (requestError) {
            setError(requestError.message || 'Unable to submit reservation.')
        } finally {
            setSubmitting(false)
        }
    }

    const tableValue = (table) => (
        typeof table === 'object' ? (table.id ?? table.table_no ?? table.number ?? table.name) : table
    )

    const tableLabel = (table) => (
        typeof table === 'object'
            ? `Table ${table.table_no ?? table.number ?? table.name ?? table.id}`
            : `Table ${table}`
    )

    return (
        <main className={styles.page}>
            <section className={styles.hero}>
                <p className={styles.eyebrow}>The Royal Table</p>
                <h1>Reserve your Little Lemon experience</h1>
                <p>Choose your dishes, select an available table, and send your reservation.</p>
            </section>

            {initialLoading && <LoadingSkeleton variant="reservation" />}
            {error && (/\b\d{3}\b/.test(error) || error.toLowerCase().includes('failed'))
                ? <ApiNotice message={error} />
                : error && <p className={styles.error} role="alert">{error}</p>}
            {success && <p className={styles.success} role="status">{success}</p>}

            {!initialLoading && (
                <form className={styles.layout} onSubmit={submitReservation}>
                    <section className={styles.menuPanel}>
                        <div className={styles.sectionHeading}>
                            <div>
                                <p className={styles.eyebrow}>Curated menu</p>
                                <h2>Add to your cart</h2>
                            </div>
                            <span className={styles.cartCount}>{orders.length} items</span>
                        </div>
                        <SearchBar
                            apiUrl={MENU_API_URL}
                            onResults={(data) => {
                                setError('')
                                setMenuItems(getCollection(data, ['items', 'results']))
                            }}
                            onError={setError}
                        />

                        <div className={styles.menuGrid}>
                            {menuItems.map((item) => {
                                const quantity = cart[item.id]?.quantity || 0
                                const category = typeof item.category === 'string'
                                    ? item.category
                                    : item.category?.title || item.category?.name

                                return (
                                    <article className={`${styles.menuCard} ${quantity ? styles.selected : ''}`} key={item.id}>
                                        <div className={styles.cardTop}>
                                            {category && <span className={styles.category}>{category}</span>}
                                            <strong>₹{Number(item.price_after_task).toFixed(2)}</strong>
                                        </div>
                                        <h3>{item.title}</h3>
                                        <div className={styles.quantity}>
                                            <button type="button" onClick={() => setQuantity(item, quantity - 1)} aria-label={`Remove one ${item.title}`}>−</button>
                                            <span>{quantity}</span>
                                            <button type="button" onClick={() => setQuantity(item, quantity + 1)} aria-label={`Add one ${item.title}`} disabled={quantity >= 10}>+</button>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>

                        {menuItems.length === 0 && <p className={styles.status}>No menu items are available.</p>}
                    </section>

                    <aside className={styles.formPanel}>
                        <p className={styles.eyebrow}>Reservation details</p>
                        <h2>Complete your booking</h2>

                        <label htmlFor="username">Name</label>
                        <input
                            id="username"
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            placeholder="Enter your Name"
                        />

                        <label htmlFor="table">Available table</label>
                        <select id="table" value={tableNo} onChange={(event) => setTableNo(event.target.value)}>
                            <option value="">Choose a free table</option>
                            {freeTables.map((table) => (
                                <option key={tableValue(table)} value={tableValue(table)}>
                                    {tableLabel(table)}
                                </option>
                            ))}
                        </select>

                        <div className={styles.summary}>
                            <span>Cart total</span>
                            <strong>₹{total.toFixed(2)}</strong>
                        </div>

                        <button className={styles.reserveButton} type="submit" disabled={submitting}>
                            {submitting ? 'Reserving...' : 'Reserve table'}
                        </button>
                    </aside>
                </form>
            )}
        </main>
    )
}

export default Reservation
