// Config-driven navbar: it renders the SAME navbarConfig that generates the routes, and hides
// entries the user isn't entitled to (hasEntitlement). Angular replica: a component looping the
// same config with an *ngIf-style @if on the entitlement check.

import { NavLink } from 'react-router-dom';
import { navbarConfig } from '../config/navbarConfig';
import { useUser } from '../state/UserContext';
import { hasEntitlement } from '../util/auth';
import { toggleTheme } from '../theme';

export function Navbar() {
  const user = useUser();
  const visible = navbarConfig.filter((n) => hasEntitlement(user.roles, n.roles));

  return (
    <nav className="navbar">
      <span className="navbar__brand">Sample Dashboard</span>
      <div className="navbar__links">
        {visible.map((n) => (
          <NavLink key={n.path} to={n.path} className={({ isActive }) => 'navbar__link' + (isActive ? ' is-active' : '')}>
            {n.pageTitle}
          </NavLink>
        ))}
      </div>
      <div className="navbar__spacer" />
      <span className="navbar__user">{user.displayName}</span>
      <button className="navbar__theme" onClick={toggleTheme} aria-label="Toggle theme">◐</button>
    </nav>
  );
}
