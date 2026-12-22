import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/vue';
import { h } from 'vue';
import SideNav from './SideNav.vue';

const items = [
  { label: 'Home', href: '/', current: true, icon: '⌂' },
  { label: 'Settings', items: [{ label: 'Members', href: '/members' }] },
];

describe('SideNav', () => {
  it('marks the current page and names groups', () => {
    render(SideNav, { props: { items } });
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass('lily-side-nav');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const group = screen.getByRole('list', { name: 'Settings' });
    expect(within(group).getByRole('link', { name: 'Members' })).toHaveAttribute('href', '/members');
  });

  it('renders links at every level through the link slot', () => {
    render(SideNav, {
      props: { items },
      slots: {
        link: ({ item, linkProps }: { item: { label: string }; linkProps: object }) =>
          h('a', { ...linkProps, 'data-router': '' }, item.label),
      },
    });
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('data-router');
      expect(link).toHaveClass('lily-side-nav__link');
    }
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});
