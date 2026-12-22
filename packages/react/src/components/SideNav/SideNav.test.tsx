import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { SideNav } from './SideNav';

const items = [
  { label: 'Home', href: '/', current: true },
  { label: 'Settings', items: [{ label: 'Members', href: '/members' }] },
];

describe('SideNav', () => {
  it('marks the current page and names groups', () => {
    render(<SideNav items={items} />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass('lily-side-nav');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const group = screen.getByRole('list', { name: 'Settings' });
    const members = within(group).getByRole('link', { name: 'Members' });
    expect(members).toHaveAttribute('href', '/members');
    expect(members).not.toHaveAttribute('aria-current');
  });

  it('renders links through renderLink', () => {
    render(
      <SideNav
        items={items}
        renderLink={({ children, ...props }) => (
          <a {...props} data-router="">
            {children}
          </a>
        )}
      />,
    );
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toHaveAttribute('data-router');
    expect(home).toHaveClass('lily-side-nav__link');
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Members' })).toHaveAttribute('data-router');
  });
});
