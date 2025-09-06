const express = require('express');
const router = express.Router();
const multer = require('multer');
const productController = require('../controllers/productController');
const authController = require('../controllers/authController');

// Configure Multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Authentication middleware
function isAuthenticated(req, res, next) {
  if (req.session.isAuthenticated) {
    return next();
  }
  req.flash('error', 'Please log in first');
  res.redirect('/admin/login');
}

router.get('/login', authController.login);
router.post('/login', authController.authenticate);
router.get('/logout', authController.logout);

router.get('/products', isAuthenticated, productController.getAllProducts);
router.get('/add-product', isAuthenticated, (req, res) => {
  res.render('admin/add-product');
});
router.post('/add-product', isAuthenticated, upload.single('image'), productController.createProduct);

router.get('/edit-product/:id', isAuthenticated, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).render('admin/404');
    }
    res.render('admin/edit-product', { product });
  } catch (error) {
    req.flash('error', 'Product not found');
    res.redirect('/admin/products');
  }
});

router.put('/edit-product/:id', isAuthenticated, upload.single('image'), productController.updateProduct);
router.delete('/delete-product/:id', isAuthenticated, productController.deleteProduct);

module.exports = router;