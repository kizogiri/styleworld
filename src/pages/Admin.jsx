import { useState, useEffect } from 'react';
import { Container, Typography, TextField, Button, Box, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton } from '@mui/material';
import { db } from '../firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

function Admin() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(''); // Selling price (unchanged)
  const [markPrice, setMarkPrice] = useState(''); // New optional mark price
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUrl2, setImageUrl2] = useState('');
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null); // Track product being edited

  // Fetch products on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(productList);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  const handleAddOrUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      // Convert size string to array (e.g., "XS, S, M" -> ["XS", "S", "M"])
      const sizesArray = size.split(',').map(s => s.trim()).filter(s => s);

      const productData = {
        name,
        price: parseFloat(price), // Selling price
        markPrice: markPrice ? parseFloat(markPrice) : null, // Optional mark price, null if not provided
        description,
        imageUrl,
        imageUrl2: imageUrl2 || '',
        color,
        sizes: sizesArray,
        createdAt: editingProduct ? editingProduct.createdAt : new Date() // Preserve original createdAt for updates
      };

      if (editingProduct) {
        // Update existing product
        const productRef = doc(db, 'products', editingProduct.id);
        await updateDoc(productRef, productData);
        setProducts(products.map(p => (p.id === editingProduct.id ? { id: p.id, ...productData } : p)));
      } else {
        // Add new product
        const docRef = await addDoc(collection(db, 'products'), productData);
        setProducts([...products, { id: docRef.id, ...productData }]);
      }

      // Clear form and reset editing state
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product: ' + error.message);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price.toString());
    setMarkPrice(product.markPrice ? product.markPrice.toString() : ''); // Set mark price for editing
    setDescription(product.description || '');
    setImageUrl(product.imageUrl);
    setImageUrl2(product.imageUrl2 || '');
    setColor(product.color || '');
    setSize(product.sizes ? product.sizes.join(', ') : '');
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setProducts(products.filter(p => p.id !== productId));
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product: ' + error.message);
    }
  };

  const resetForm = () => {
    setName('');
    setPrice('');
    setMarkPrice(''); // Reset mark price
    setDescription('');
    setImageUrl('');
    setImageUrl2('');
    setColor('');
    setSize('');
    setEditingProduct(null);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 10 }}>
      <Typography variant="h4" gutterBottom>
        Admin - {editingProduct ? 'Edit Product' : 'Add Product'}
      </Typography>
      <Box component="form" onSubmit={handleAddOrUpdateProduct} sx={{ mb: 4 }}>
        <TextField
          fullWidth
          label="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          margin="normal"
          required
        />
        <TextField
          fullWidth
          label="Selling Price"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          margin="normal"
          required
        />
        <TextField
          fullWidth
          label="Mark Price (Optional)"
          type="number"
          value={markPrice}
          onChange={(e) => setMarkPrice(e.target.value)}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          margin="normal"
          multiline
          rows={4}
        />
        <TextField
          fullWidth
          label="Image URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          margin="normal"
          required
        />
        <TextField
          fullWidth
          label="Second Image URL (Optional)"
          value={imageUrl2}
          onChange={(e) => setImageUrl2(e.target.value)}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Sizes (comma-separated, e.g., XS, S, M)"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          margin="normal"
        />
        <Box sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" sx={{ mr: 2 }}>
            {editingProduct ? 'Update Product' : 'Add Product'}
          </Button>
          {editingProduct && (
            <Button variant="outlined" onClick={resetForm}>
              Cancel
            </Button>
          )}
        </Box>
      </Box>

      <Typography variant="h5" gutterBottom>
        Product List
      </Typography>
      <List>
        {products.length > 0 ? (
          products.map((product) => (
            <ListItem key={product.id}>
              <ListItemText
                primary={product.name}
                secondary={
                  <>
                    Selling Price: Rs.{product.price} 
                    {product.markPrice ? ` | Mark Price: Rs.${product.markPrice}` : ''} |{' '}
                    Description: {product.description || 'N/A'} |{' '}
                    Color: {product.color || 'N/A'} | Sizes: {(product.sizes || []).join(', ') || 'N/A'} |{' '}
                    <a href={product.imageUrl} target="_blank" rel="noopener noreferrer">Image 1</a>
                    {product.imageUrl2 && (
                      <> | <a href={product.imageUrl2} target="_blank" rel="noopener noreferrer">Image 2</a></>
                    )}
                  </>
                }
              />
              <ListItemSecondaryAction>
                <IconButton edge="end" aria-label="edit" onClick={() => handleEditProduct(product)}>
                  <EditIcon />
                </IconButton>
                <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteProduct(product.id)}>
                  <DeleteIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))
        ) : (
          <Typography>No products found.</Typography>
        )}
      </List>
    </Container>
  );
}

export default Admin;