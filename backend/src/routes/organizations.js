const express = require('express');
const organizationController = require('../controllers/organizationController');

const router = express.Router();

// Organization CRUD routes
router.post('/', organizationController.createOrganization);
router.get('/', organizationController.listOrganizations);
router.get('/:id', organizationController.getOrganizationById);
router.put('/:id', organizationController.updateOrganization);
router.delete('/:id', organizationController.deleteOrganization);

module.exports = router;
