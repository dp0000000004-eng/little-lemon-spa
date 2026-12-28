import { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './AdminBilling.module.css'

const LOGIN_API_URL = import.meta.env.VITE_ADMIN_LOGIN_API_URL || '/api/admin/login/'
const BILLING_API_URL = import.meta.env.VITE_ADMIN_BILLING_API_URL || '/api/admin/billing/'

const getCookie = (name) => {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`))
    return match ? decodeURIComponent(match.split('=')[1]) : ''
}

const getCollection = (data) => (
    Array.isArray(data) ? data : data?.unbilled_tables || data?.reservations || data?.results || []
)

const getUsername = (reservation) => {
    if (typeof reservation?.username === 'object') {
        return reservation.username.username || reservation.username.name || ''
    }
    if (typeof reservation?.user === 'object') {
        return reservation.user.username || reservation.user.name || ''
    }
    return reservation?.username || reservation?.user || ''
}

const getTable = (reservation) => (
    reservation?.table_no
    ?? reservation?.table
    ?? reservation?.table_number
    ?? '—'
)

const getTableLabel = (table) => (
    typeof table === 'object'
        ? `Table ${table.table_no ?? table.number ?? table.name ?? table.id}`
        : `Table ${table}`
)

const getBill = (reservation) => {
    const value = reservation?.total_bill ?? reservation?.total ?? reservation?.bill ?? 0
    const number = Number(value)
    return Number.isFinite(number) ? number : 0
}

const AdminBilling = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' })
    const [authenticated, setAuthenticated] = useState(false)
    const [reservations, setReservations] = useState([])
    const [usernameFilter, setUsernameFilter] = useState('')
    const [selectedId, setSelectedId] = useState('')
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')

    const loadReservations = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            const response = await fetch(BILLING_API_URL, {
                credentials: 'include',
                headers: { Accept: 'application/json' },
            })
            const data = await response.json().catch(() => ({}))
            if (response.status === 401 || response.status === 403) {
                setAuthenticated(false)
                setReservations([])
                return
            }
            if (!response.ok) throw new Error(data.detail || data.error || `Unable to load bills (${response.status})`)

            setReservations(getCollection(data))
            setAuthenticated(true)
            setNotice('')
        } catch (requestError) {
            setError(requestError.message || 'Unable to load unbilled reservations.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        const timer = window.setTimeout(loadReservations, 0)
        return () => window.clearTimeout(timer)
    }, [loadReservations])

    const login = async (event) => {
        event.preventDefault()
        setError('')
        setNotice('')
        setLoading(true)

        try {
            const csrf = getCookie('csrftoken')
            const formData = new URLSearchParams()
            formData.append('username', credentials.username)
            formData.append('password', credentials.password)

            const response = await fetch(LOGIN_API_URL, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    ...(csrf ? { 'X-CSRFToken': csrf } : {}),
                },
                body: formData,
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.detail || data.error || 'Invalid admin credentials.')

            setAuthenticated(true)
            setCredentials((current) => ({ ...current, password: '' }))
            await loadReservations()
        } catch (requestError) {
            setError(requestError.message || 'Unable to sign in.')
        } finally {
            setLoading(false)
        }
    }

    const filteredReservations = useMemo(() => {
        const query = usernameFilter.trim().toLowerCase()
        if (!query) return reservations
        return reservations.filter((reservation) =>
            String(getUsername(reservation)).toLowerCase().includes(query),
        )
    }, [reservations, usernameFilter])

    const selected = reservations.find((reservation) => String(reservation.id) === String(selectedId))

    const submitBill = async () => {
        if (!selected) return
        setSubmitting(true)
        setError('')
        setNotice('')

        try {
            const csrf = getCookie('csrftoken')
            const formData = new URLSearchParams()
            formData.append('reserv_id', selected.id)

            const response = await fetch(BILLING_API_URL, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    ...(csrf ? { 'X-CSRFToken': csrf } : {}),
                },
                body: formData,
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.detail || data.error || 'Unable to finalize billing.')

            setReservations((current) => current.filter((reservation) => reservation.id !== selected.id))
            setSelectedId('')
            setNotice(data.message || 'Billing completed successfully.')
        } catch (requestError) {
            setError(requestError.message || 'Unable to finalize billing.')
        } finally {
            setSubmitting(false)
        }
    }

    if (!authenticated) {
        return (
            <main className={styles.loginPage}>
                <form className={styles.loginCard} onSubmit={login}>
                    <p className={styles.eyebrow}>Staff access</p>
                    <h1>Billing desk</h1>
                    <p className={styles.intro}>Sign in with an admin account to review outstanding tables.</p>
                    {error && <p className={styles.error} role="alert">{error}</p>}
                    <label htmlFor="admin-username">Username</label>
                    <input
                        id="admin-username"
                        value={credentials.username}
                        onChange={(event) => setCredentials((current) => ({ ...current, username: event.target.value }))}
                        autoComplete="username"
                        required
                    />
                    <label htmlFor="admin-password">Password</label>
                    <input
                        id="admin-password"
                        type="password"
                        value={credentials.password}
                        onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))}
                        autoComplete="current-password"
                        required
                    />
                    <button className={styles.loginButton} type="submit" disabled={loading}>
                        {loading ? 'Signing in...' : 'Enter billing desk'}
                    </button>
                </form>
            </main>
        )
    }

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={styles.eyebrow}>Little Lemon · Administration</p>
                    <h1>Final billing</h1>
                </div>
                <div className={styles.headerActions}>
                    <span>{reservations.length} outstanding</span>
                    <button type="button" onClick={loadReservations} disabled={loading}>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
            </header>

            {error && <p className={styles.error} role="alert">{error}</p>}
            {notice && <p className={styles.notice} role="status">{notice}</p>}

            <section className={styles.toolbar}>
                <label htmlFor="username-filter">Filter by username</label>
                <input
                    id="username-filter"
                    type="search"
                    value={usernameFilter}
                    onChange={(event) => setUsernameFilter(event.target.value)}
                    placeholder="Search guest..."
                />
            </section>

            <div className={styles.layout}>
                <section className={styles.tablePanel}>
                    <div className={styles.tableHeading}>
                        <span>Guest / table</span>
                        <span>Booked</span>
                        <span>Bill</span>
                    </div>
                    {loading && <p className={styles.empty}>Loading outstanding tables...</p>}
                    {!loading && filteredReservations.map((reservation) => (
                        <button
                            type="button"
                            key={reservation.id}
                            className={`${styles.reservationRow} ${String(selectedId) === String(reservation.id) ? styles.selected : ''}`}
                            onClick={() => setSelectedId(reservation.id)}
                        >
                            <span>
                                <strong>{getUsername(reservation) || 'Unknown guest'}</strong>
                                <small>{getTableLabel(getTable(reservation))}</small>
                            </span>
                            <span>{reservation.booked_at ? new Date(reservation.booked_at).toLocaleString() : '—'}</span>
                            <strong>₹{getBill(reservation).toFixed(2)}</strong>
                        </button>
                    ))}
                    {!loading && filteredReservations.length === 0 && (
                        <p className={styles.empty}>No outstanding reservations match this view.</p>
                    )}
                </section>

                <aside className={styles.billPanel}>
                    {selected ? (
                        <>
                            <p className={styles.eyebrow}>Selected reservation</p>
                            <h2>{getUsername(selected) || 'Guest'}</h2>
                            <p className={styles.meta}>{getTableLabel(getTable(selected))}</p>
                            <div className={styles.total}>
                                <span>Total bill</span>
                                <strong>₹{getBill(selected).toFixed(2)}</strong>
                            </div>
                            <p className={styles.confirmation}>Confirm that payment or settlement is complete.</p>
                            <button className={styles.confirmButton} type="button" onClick={submitBill} disabled={submitting}>
                                {submitting ? 'Finalizing...' : 'Confirm & submit'}
                            </button>
                        </>
                    ) : (
                        <div className={styles.placeholder}>
                            <span aria-hidden="true">₹</span>
                            <h2>Select a table</h2>
                            <p>Choose an outstanding reservation to review and finalize it.</p>
                        </div>
                    )}
                </aside>
            </div>
        </main>
    )
}

export default AdminBilling
