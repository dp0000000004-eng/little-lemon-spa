import styles from './LoadingSkeleton.module.css'

const LoadingSkeleton = ({ variant = 'cards', count = 6 }) => {
    if (variant === 'reservation') {
        return (
            <div className={styles.reservation} role="status" aria-label="Loading reservation">
                <div className={styles.reservationMenu}>
                    <div className={`${styles.line} ${styles.short}`} />
                    <div className={`${styles.line} ${styles.title}`} />
                    <div className={styles.reservationGrid}>
                        {Array.from({ length: 4 }, (_, index) => (
                            <div className={styles.reservationCard} key={index}>
                                <div className={styles.line} />
                                <div className={`${styles.line} ${styles.medium}`} />
                                <div className={`${styles.line} ${styles.short}`} />
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.reservationForm}>
                    <div className={`${styles.line} ${styles.short}`} />
                    <div className={`${styles.line} ${styles.title}`} />
                    <div className={`${styles.block} ${styles.input}`} />
                    <div className={`${styles.block} ${styles.input}`} />
                    <div className={`${styles.block} ${styles.button}`} />
                </div>
            </div>
        )
    }

    return (
        <div className={styles.cards} role="status" aria-label="Loading menu items">
            {Array.from({ length: count }, (_, index) => (
                <div className={styles.card} key={index}>
                    <div className={`${styles.line} ${styles.short}`} />
                    <div className={`${styles.line} ${styles.title}`} />
                    <div className={`${styles.line} ${styles.medium}`} />
                    <div className={`${styles.line} ${styles.short}`} />
                </div>
            ))}
        </div>
    )
}

export default LoadingSkeleton
