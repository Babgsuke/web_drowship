const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort('-createdAt');
    res.render('web/index', { products });
  } catch (error) {
    req.flash('error', 'Failed to load products');
    res.redirect('/');
  }
};

exports.getProductDetail = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).render('web/404');
    }
    res.render('web/product-detail', { product });
  } catch (error) {
    req.flash('error', 'Product not found');
    res.redirect('/');
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    
    let imageUrl = '/images/default.jpg';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const newProduct = new Product({
      name,
      description,
      price,
      image: imageUrl,
      category
    });

    await newProduct.save();
    req.flash('success', 'Product added successfully');
    res.redirect('/admin/products');
  } catch (error) {
    req.flash('error', 'Failed to add product');
    res.redirect('/admin/add-product');
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const updateData = { name, description, price, category };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
      
      // Delete old image if exists
      const product = await Product.findById(req.params.id);
      if (product.image && product.image !== '/images/default.jpg') {
        const oldImagePath = path.join(__dirname, '..', 'public', product.image);
        fs.unlink(oldImagePath, err => {
          if (err) console.error('Error deleting old image:', err);
        });
      }
    }

    await Product.findByIdAndUpdate(req.params.id, updateData);
    req.flash('success', 'Product updated successfully');
    res.redirect('/admin/products');
  } catch (error) {
    req.flash('error', 'Failed to update product');
    res.redirect(`/admin/edit-product/${req.params.id}`);
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (product.image && product.image !== '/images/default.jpg') {
      const imagePath = path.join(__dirname, '..', 'public', product.image);
      fs.unlink(imagePath, err => {
        if (err) console.error('Error deleting image:', err);
      });
    }

    await Product.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted successfully');
    res.redirect('/admin/products');
  } catch (error) {
    req.flash('error', 'Failed to delete product');
    res.redirect('/admin/products');
  }
};