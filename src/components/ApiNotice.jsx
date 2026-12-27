import styles from './ApiNotice.module.css'

const ApiNotice = ({ message, onRetry }) => {
    const statusMatch = message.match(/(\d{3})/)
    const status = statusMatch?.[1]
    const isServerError = status && Number(status) >= 500

    return (
        <section className={styles.notice} role="alert">
            <div className={styles.orbit} aria-hidden="true">
                <span>{isServerError ? status : '!'}</span>
            </div>
            <div>
                <p className={styles.kicker}>{isServerError ? 'Kitchen signal interrupted' : 'A little hiccup'}</p>
                <h2>{isServerError ? 'The kitchen is catching up' : 'We could not load that yet'}</h2>
                <p className={styles.message}>
                    {isServerError
                        ? 'Our service returned a temporary server error. Please try again in a moment.'
                        : message}
                </p>
            </div>
            {onRetry && (
                <button type="button" className={styles.retry} onClick={onRetry}>
                    Try again
                </button>
            )}
        </section>
    )
}

export default ApiNotice
