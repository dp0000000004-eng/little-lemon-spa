import { NavLink } from 'react-router';
import styles from './NavBar.module.css'

const NavBar = () => {
    return (
        <header className={styles.header}>
            <nav className={styles.nav} aria-label="Primary navigation">
                <NavLink to="/" end>Home</NavLink>
                <NavLink to="/menus">Menus</NavLink>
                <NavLink to="/reservation">Reservation</NavLink>
            </nav>
        </header>
    )
}

export default NavBar