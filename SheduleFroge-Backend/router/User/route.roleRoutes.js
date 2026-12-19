const express = require('express');
const router = express.Router();
const {
  AddRole,
GetAllRole,
GetRoleById,
UpdateRole,
DeleteRole
} = require('../../controller/User/role.controller');
const verifyAndCheckAdmin = require('../../middleware/auth.middleware');


router.post('/add', AddRole);
// router.post('/add', verifyAndCheckAdmin, AddTask);
router.get('/all', GetAllRole);
router.get('/:id', GetRoleById);
router.put('/update/:id', UpdateRole);
router.delete('/delete/:id', DeleteRole);

module.exports = router;