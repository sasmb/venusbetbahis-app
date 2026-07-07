import { getApolloClient } from 'lib/apollo-client';
import { getTopLevelPages } from 'lib/pages';
import { getAllCategories, categoryPathBySlug } from 'lib/categories';
import { QUERY_ALL_MENUS } from 'data/menus';

export const MENU_LOCATION_NAVIGATION_DEFAULT = 'DEFAULT_NAVIGATION';

// Categories excluded from the auto-generated primary navigation
const NAVIGATION_EXCLUDE_CATEGORIES = ['uncategorized'];

/**
 * getAllMenus
 */

export async function getAllMenus() {
  const apolloClient = getApolloClient();

  const data = await apolloClient.query({
    query: QUERY_ALL_MENUS,
  });

  const menus = data?.data.menus.edges.map(mapMenuData);

  const defaultNavigation = createMenuFromPages({
    locations: [MENU_LOCATION_NAVIGATION_DEFAULT],
    pages: await getTopLevelPages({
      queryIncludes: 'index',
    }),
  });

  menus.push(defaultNavigation);

  // Build the primary navigation directly from the category taxonomy. This site
  // is headless and its host blocks the endpoints needed to register/manage a
  // native WordPress menu, so we derive the nav (parents + nested children) from
  // categories instead. It auto-reflects category changes and needs no backend
  // menu. Pushed only when categories resolve so a failure can't break the site.

  const categoryNavigation = await createMenuFromCategories({
    location: process.env.WORDPRESS_MENU_LOCATION_NAVIGATION,
  });

  if (categoryNavigation) {
    menus.push(categoryNavigation);
  }

  return {
    menus,
  };
}

/**
 * createMenuFromCategories
 * Builds a hierarchical navigation menu from the category taxonomy. Returns a
 * menu object shaped like the others (flat menuItems + locations) so that
 * findMenuByLocation / parseHierarchicalMenu can nest and render it unchanged.
 * Returns undefined if no usable location or categories are available.
 */

export async function createMenuFromCategories({ location } = {}) {
  if (!location) return undefined;

  let categories;
  try {
    ({ categories } = await getAllCategories());
  } catch (e) {
    console.log(`[menus][createMenuFromCategories] Failed to load categories: ${e.message}`);
    return undefined;
  }

  const menuItems = (categories || [])
    .filter((category) => category?.slug && !NAVIGATION_EXCLUDE_CATEGORIES.includes(category.slug))
    // databaseId order mirrors creation order, which matches the intended
    // taxonomy order (parents first, then children in sequence)
    .sort((a, b) => a.databaseId - b.databaseId)
    .map((category) => ({
      id: category.databaseId,
      parentId: category.parentDatabaseId || 0,
      label: category.name,
      title: category.name,
      path: categoryPathBySlug(category.slug),
    }));

  if (menuItems.length === 0) {
    // M1 offline placeholder: no WordPress backend yet, so surface a betting-led
    // Turkish nav so the branded site is reviewable. Replaced by the real
    // category-derived nav (in betting-first creation order) once the backend exists.
    const FALLBACK = [
      { slug: 'bahis-rehberleri', name: 'Bahis Rehberleri' },
      { slug: 'iddaa', name: 'IDDAA' },
      { slug: 'tahminler', name: 'Tahminler' },
      { slug: 'mac-merkezi', name: 'Maç Merkezi' },
      { slug: 'futbol', name: 'Futbol' },
      { slug: 'basketbol', name: 'Basketbol' },
      { slug: 'diger-sporlar', name: 'Diğer Sporlar' },
    ];
    return {
      menuItems: FALLBACK.map((c, i) => ({
        id: 1000 + i,
        parentId: 0,
        label: c.name,
        title: c.name,
        path: categoryPathBySlug(c.slug),
      })),
      locations: [location],
    };
  }

  return {
    menuItems,
    locations: [location],
  };
}

/**
 * mapMenuData
 */

export function mapMenuData(menu = {}) {
  const { node } = menu;
  const data = { ...node };

  data.menuItems = data.menuItems.edges.map(({ node }) => {
    return { ...node };
  });

  return data;
}

/**
 * mapPagesToMenuItems
 */

export function mapPagesToMenuItems(pages) {
  return pages.map(({ id, uri, title }) => {
    return {
      label: title,
      path: uri,
      id,
    };
  });
}

/**
 * createMenuFromPages
 */

export function createMenuFromPages({ locations, pages }) {
  return {
    menuItems: mapPagesToMenuItems(pages),
    locations,
  };
}

/**
 * parseHierarchicalMenu
 */
export const parseHierarchicalMenu = (
  data = [],
  { idKey = 'id', parentKey = 'parentId', childrenKey = 'children' } = {}
) => {
  const tree = [];
  const childrenOf = {};

  data.forEach((item) => {
    const newItem = { ...item };
    const { [idKey]: id, [parentKey]: parentId = 0 } = newItem;
    childrenOf[id] = childrenOf[id] || [];
    newItem[childrenKey] = childrenOf[id];
    parentId ? (childrenOf[parentId] = childrenOf[parentId] || []).push(newItem) : tree.push(newItem);
  });
  return tree;
};

/**
 * findMenuByLocation
 */

export function findMenuByLocation(menus, location) {
  if (typeof location !== 'string') {
    throw new Error('Failed to find menu by location - location is not a string.');
  }

  const menu = menus.find(({ locations }) => {
    return locations.map((loc) => loc.toUpperCase()).includes(location.toUpperCase());
  });

  return menu && parseHierarchicalMenu(menu.menuItems);
}
