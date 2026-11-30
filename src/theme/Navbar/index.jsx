import React from 'react';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';

export default function Navbar() {
  const {navbar} = useThemeConfig();
  return (
    <header className="site-header">
      <Link className="site-signature" to="/">{navbar.title}</Link>
      <nav aria-label="Main navigation">
        {navbar.items.map(({to, label}) => <Link key={to} to={to} activeClassName="current-section">{label}</Link>)}
      </nav>
    </header>
  );
}
