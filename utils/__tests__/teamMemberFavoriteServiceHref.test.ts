import { describe, expect, it } from 'vitest';

import { hairstyleDetailHref } from '@/constants/profileDetailRoutes';
import { teamMemberFavoriteServiceHref } from '@/utils/teamMemberPageHelpers';

describe('teamMemberFavoriteServiceHref', () => {
  it('parsuje slug z /sluzby/… → hairstyle detail', () => {
    expect(
      teamMemberFavoriteServiceHref(
        {
          id: 'crm-uuid',
          name: 'Success bowl cut',
          webUrl: 'https://www.realbarber.cz/sluzby/success-bowl-cut',
        },
        'cs'
      )
    ).toBe(hairstyleDetailHref('success-bowl-cut'));
  });

  it('bez webUrl použije CRM id pro hairstyle detail', () => {
    expect(
      teamMemberFavoriteServiceHref({ id: ' hairstyle-uuid ', name: 'Bowl' }, 'cs')
    ).toBe(hairstyleDetailHref('hairstyle-uuid'));
  });
});