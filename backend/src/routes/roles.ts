import express, { Response } from 'express';
import { Role } from '../models/Role';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

/**
 * GET /api/roles
 * Get all available roles
 */
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roles = await Role.find().select('roleId roleName description category requiredSkills');
    res.json(roles);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch roles' });
  }
});

/**
 * GET /api/roles/:id
 * Get a specific role by roleId
 */
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = await Role.findOne({ roleId: req.params.id });
    
    if (!role) {
      res.status(404).json({ error: 'Role not found' });
      return;
    }

    res.json(role);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch role' });
  }
});

export default router;

