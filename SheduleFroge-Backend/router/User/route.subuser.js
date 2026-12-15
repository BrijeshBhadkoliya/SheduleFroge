const express = require('express');
const router = express.Router();
const {
  AddSubUser,
  GetAllSubUsers,
  GetSubUserById,
  UpdateSubUser,
  DeleteSubUser,
} = require('../../controller/User/subuser.controller');
const verifyAndCheckAdmin = require('../../middleware/auth.middleware');

router.post('/add', AddSubUser);
// router.post('/add', verifyAndCheckAdmin, AddSubUser);
router.get('/all', GetAllSubUsers); 
router.get('/:id', GetSubUserById);
router.put('/update/:id', UpdateSubUser);
router.delete('/delete/:id', DeleteSubUser);

module.exports = router;