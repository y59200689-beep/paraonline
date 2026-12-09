// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { AnnouncementBar } from '../components/Header/AnnouncementBar';
import { DesktopActions } from '../components/Header/DesktopActions';
import { SearchPill } from '../components/Header/SearchPill';

vi.mock('../components/Header/SearchDropdown', () => ({ SearchDropdown: () => null }));
afterEach(cleanup);

describe('Redesigned desktop header', () => {
  it('shows the festive announcement and links to the existing offers catalog', () => {
    render(<AnnouncementBar language="FR" />);
    expect(screen.getByRole('complementary', { name: 'Offres des fêtes' })).toBeTruthy();
    expect(screen.getByText('Noël & Nouvel An')).toBeTruthy();
    expect(screen.getByText('Éditions limitées')).toBeTruthy();
    const message = screen.getByText('Des offres festives sur vos marques préférées');
    expect(message.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
    const offers = screen.getByRole('link', { name: 'Voir les offres' });
    expect(offers.classList.contains('public-cta')).toBe(true);
    expect(offers.getAttribute('href')).toBe('/products?category=offers');
  });

  it('preserves account, cart and wishlist actions while removing the desktop wallet button', () => {
    const onCartOpen = vi.fn(), onWalletOpen = vi.fn(), onWishlistOpen = vi.fn();
    render(<DesktopActions language="FR" isRTL={false} cartCount={2} subtotal={26.4}
      isBumping={false} isJiggling={false} wishlistCount={3} points={120}
      ratesLoading={false} convertPrice={value => `${value.toFixed(2)} DH`}
      onCartOpen={onCartOpen} onWalletOpen={onWalletOpen} onWishlistOpen={onWishlistOpen} />);
    expect(screen.getByRole('link', {name: 'Mon compte'}).getAttribute('href')).toBe('/customer');
    expect(screen.getByText('26.40 DH')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Voir mon panier'}));
    expect(screen.queryByRole('button', {name: 'Mon Portefeuille Beauté'})).toBeNull();
    fireEvent.click(screen.getByRole('button', {name: "Ma Liste d'Envies"}));
    expect(onCartOpen).toHaveBeenCalledOnce();
    expect(onWalletOpen).not.toHaveBeenCalled();
    expect(onWishlistOpen).toHaveBeenCalledOnce();
  });

  it('preserves search editing, clearing and category selection', () => {
    const setSearchQuery = vi.fn(), setShowSearch = vi.fn(), setSelectedCategoryId = vi.fn(), setShowCategoryDropdown = vi.fn();
    render(<SearchPill searchRef={React.createRef()} categoryRef={React.createRef()}
      language="FR" isRTL={false} searchQuery="soin" setSearchQuery={setSearchQuery}
      showSearch={false} setShowSearch={setShowSearch} selectedCategoryId="all"
      setSelectedCategoryId={setSelectedCategoryId} showCategoryDropdown={true}
      setShowCategoryDropdown={setShowCategoryDropdown} hoveredCategoryId={null}
      setHoveredCategoryId={vi.fn()} searchResults={[]} matchedIngredients={[]}
      convertPrice={String} onSuggestionClick={vi.fn()} onIngredientClick={vi.fn()}
      onQuickAdd={vi.fn()} onOpenDiagnostic={vi.fn()} onSearchSubmit={vi.fn()} />);
    fireEvent.change(screen.getByRole('textbox', {name: 'Rechercher des produits'}), {target: {value: 'crème'}});
    expect(setSearchQuery).toHaveBeenCalledWith('crème');
    expect(setShowSearch).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('button', {name: 'Effacer la recherche'}));
    expect(setSearchQuery).toHaveBeenCalledWith('');
    expect(screen.getByRole('button', {name: 'Coffrets Cadeaux'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Compléments'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Visage'}));
    expect(setSelectedCategoryId).toHaveBeenCalledWith('visage');
    expect(setShowCategoryDropdown).toHaveBeenCalledWith(false);
  });
});
