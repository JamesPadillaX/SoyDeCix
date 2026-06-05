import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.ts';
import { ListingController } from '../controllers/listing.controller.ts';
import { AdminController } from '../controllers/admin.controller.ts';
import { PublicController } from '../controllers/public.controller.ts';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.middleware.ts';

export const apiRouter = Router();

const authCtrl = new AuthController();
const listingCtrl = new ListingController();
const adminCtrl = new AdminController();
const publicCtrl = new PublicController();

// --- AUTH ROUTINGS ---
apiRouter.post('/auth/register', (req, res) => authCtrl.register(req, res));
apiRouter.post('/auth/login', (req, res) => authCtrl.login(req, res));
apiRouter.get('/auth/profile', authMiddleware, (req, res) => authCtrl.getProfile(req, res));
apiRouter.put('/auth/profile', authMiddleware, (req, res) => authCtrl.updateProfile(req, res));
apiRouter.post('/auth/change-password', authMiddleware, (req, res) => authCtrl.changePassword(req, res));

// --- LISTINGS ROUTINGS ---
apiRouter.get('/listings', (req, res) => listingCtrl.getListings(req, res));
apiRouter.get('/listings/:id', (req, res) => listingCtrl.getListingById(req, res));
apiRouter.post('/listings/:id/whatsapp-click', (req, res) => listingCtrl.trackWhatsappClick(req, res));
apiRouter.post('/listings', authMiddleware, (req, res) => listingCtrl.createListing(req, res));
apiRouter.put('/listings/:id', authMiddleware, (req, res) => listingCtrl.updateListing(req, res));
apiRouter.post('/listings/:id/renew', authMiddleware, (req, res) => listingCtrl.renewListing(req, res));
apiRouter.patch('/listings/:id/status', authMiddleware, (req, res) => listingCtrl.changeStatus(req, res));
apiRouter.delete('/listings/:id', authMiddleware, (req, res) => listingCtrl.deleteListing(req, res));

// --- FAVORITES ROUTINGS ---
apiRouter.get('/favorites', authMiddleware, (req, res) => listingCtrl.getFavorites(req, res));
apiRouter.post('/listings/:id/favorite', authMiddleware, (req, res) => listingCtrl.toggleFavorite(req, res));

// --- PUBLIC MASTER DATA & REPORTS ---
apiRouter.get('/locations', (req, res) => publicCtrl.getLocations(req, res));
apiRouter.get('/categories', (req, res) => publicCtrl.getCategories(req, res));
apiRouter.get('/plans', (req, res) => publicCtrl.getPlans(req, res));
apiRouter.get('/banners', (req, res) => publicCtrl.getBanners(req, res));
apiRouter.get('/settings', (req, res) => publicCtrl.getSettings(req, res));
apiRouter.get('/notifications', (req, res) => publicCtrl.getNotifications(req, res));
apiRouter.post('/listings/:id/report', (req, res) => publicCtrl.submitReport(req, res));

// --- ADMIN / MODERATOR ROUTINGS ---
apiRouter.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.getStats(req, res));
apiRouter.get('/admin/listings', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.getAdminListings(req, res));
apiRouter.patch('/admin/listings/:id/review', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.reviewListing(req, res));
apiRouter.post('/admin/listings/:id/toggle-featured', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.toggleFeatured(req, res));
apiRouter.delete('/admin/listings/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.deleteListing(req, res));

apiRouter.get('/admin/users', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.getUsers(req, res));
apiRouter.get('/admin/users/search', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.searchUserByEmail(req, res));
apiRouter.post('/admin/users/promote-by-email', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.promoteUserByEmail(req, res));
apiRouter.patch('/admin/users/:id/role', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.changeUserRole(req, res));
apiRouter.delete('/admin/users/:id', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.deleteUser(req, res));


apiRouter.get('/admin/reports', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.getReports(req, res));
apiRouter.patch('/admin/reports/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.resolveReport(req, res));

apiRouter.post('/admin/banners', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.createBanner(req, res));
apiRouter.put('/admin/banners/:id', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.updateBanner(req, res));
apiRouter.delete('/admin/banners/:id', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.deleteBanner(req, res));

apiRouter.get('/admin/detailed-categories', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.getDetailedCategories(req, res));
apiRouter.post('/admin/categories', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.createCategory(req, res));
apiRouter.put('/admin/categories/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.updateCategory(req, res));
apiRouter.delete('/admin/categories/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.deleteCategory(req, res));

apiRouter.post('/admin/settings', authMiddleware, roleMiddleware(['ADMIN']), (req, res) => adminCtrl.updateSettings(req, res));

apiRouter.post('/admin/notifications', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.createNotification(req, res));
apiRouter.put('/admin/notifications/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.updateNotification(req, res));
apiRouter.delete('/admin/notifications/:id', authMiddleware, roleMiddleware(['ADMIN', 'MODERADOR']), (req, res) => adminCtrl.deleteNotification(req, res));
