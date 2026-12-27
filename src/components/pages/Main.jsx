import { NavLink } from 'react-router'
import styles from './Main.module.css'

const Main = () => {
    return (
        <main className={styles.page}>
            <section className={styles.hero}>
                <div className={styles.heroInner}>
                    <div>
                        <p className={styles.eyebrow}>Mediterranean kitchen</p>
                        <h1>Little Lemon</h1>
                        <p className={styles.location}>Chicago</p>
                        <p className={styles.heroCopy}>
                            Bright seasonal flavors, warm hospitality, and classic Mediterranean dishes
                            served with a modern neighborhood spirit.
                        </p>
                        <div className={styles.actions}>
                            <NavLink className={styles.primary} to="/reservation">Reserve a table</NavLink>
                            <NavLink className={styles.secondary} to="/menus">Explore the menu</NavLink>
                        </div>
                    </div>
                    <div className={styles.art} aria-hidden="true">
                        <div className={styles.plate}>
                            <span className={styles.lemon} />
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHeading}>
                    <div>
                        <p className={styles.eyebrow}>Made for gathering</p>
                        <h2>A taste of the Mediterranean</h2>
                    </div>
                    <NavLink to="/menus">View weekly menu →</NavLink>
                </div>

                <div className={styles.features}>
                    <article className={styles.feature}>
                        <span>01</span>
                        <h3>Seasonal ingredients</h3>
                        <p>Fresh, colorful dishes built around produce at its brightest.</p>
                    </article>
                    <article className={styles.feature}>
                        <span>02</span>
                        <h3>Neighborhood warmth</h3>
                        <p>An inviting table for lunch, dinner, celebrations, and every day.</p>
                    </article>
                    <article className={styles.feature}>
                        <span>03</span>
                        <h3>Effortless reservation</h3>
                        <p>Choose a table and prepare your favorites before you arrive.</p>
                    </article>
                </div>
            </section>

            <footer className={styles.footer}>
                <div className={styles.footerInner}>
                    <p>
                        © {new Date().getFullYear()} Little Lemon-inspired independent project.
                        Little Lemon and associated branding belong to their respective owners.
                    </p>
                    <p>
                        Design inspired by the Little Lemon restaurant experience featured in Meta&apos;s
                        Front-End Developer learning program. This is an independent, non-commercial
                        demonstration and is not an official restaurant website.
                    </p>
                </div>
            </footer>
        </main>
    )
}

export default Main
