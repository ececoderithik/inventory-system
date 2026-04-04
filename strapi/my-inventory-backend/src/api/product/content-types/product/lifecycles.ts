import { invalidateProductCaches } from '../../../../utils/redis';
import { getStrapiGlobal } from '../../../../utils/strapi-global';

export default {
  async afterUpdate() {
    await invalidateProductCaches(getStrapiGlobal());
  },

  async afterDelete() {
    await invalidateProductCaches(getStrapiGlobal());
  },
};
