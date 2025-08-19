# Private Configuration Setup

This project uses a private configuration system to keep sensitive data separate from the main codebase.

## 🔒 **Private Configuration**

### **What's Private:**
- Brand blacklist (brands to ignore during scraping)
- Any other sensitive configuration data

### **How It Works:**
1. **`src/private-config.js`** - Your actual private configuration (not committed to git)
2. **`src/private-config.template.js`** - Template file (safe to commit)
3. **`src/config.js`** - Main config that imports from private config

## 🚀 **Setup Instructions**

### **Step 1: Create Your Private Config**
```bash
# Copy the template to create your private config
cp src/private-config.template.js src/private-config.js
```

### **Step 2: Edit Your Private Config**
```javascript
// src/private-config.js
export const BRAND_BLACKLIST = [
  "Brand You Want To Ignore",
  "Another Brand",
  // Add more brands as needed
];
```

### **Step 3: Verify Setup**
The main config file (`src/config.js`) will automatically import your private configuration.

## 📁 **File Structure**

```
src/
├── config.js                    # Main configuration (committed)
├── private-config.js           # Your private config (NOT committed)
├── private-config.template.js  # Template file (committed)
└── ...
```

## 🔐 **Security**

- **`src/private-config.js`** is in `.gitignore` and will never be committed
- Each team member can have their own private configuration
- The template file shows the expected structure without revealing actual data

## 📝 **Example Usage**

### **Private Config (`src/private-config.js`):**
```javascript
export const BRAND_BLACKLIST = [
  "Solo Me",
  "Brand X",
  "Brand Y"
];
```

### **Main Config (`src/config.js`):**
```javascript
// Automatically imports your private config
import { BRAND_BLACKLIST } from "./private-config.js";
export { BRAND_BLACKLIST };

// Rest of your configuration...
```

## ⚠️ **Important Notes**

1. **Never commit `src/private-config.js`** - it's in `.gitignore`
2. **Always commit `src/private-config.template.js`** - it helps other team members
3. **Update the template** if you add new private configuration options
4. **Share private configs securely** - not through version control

## 🛠️ **Troubleshooting**

### **Error: Cannot find module './private-config.js'**
- Make sure you've created `src/private-config.js` from the template
- Check that the file path is correct

### **Private config not working**
- Verify the export syntax matches the template
- Check that `src/config.js` is importing correctly

Perfect for keeping sensitive data private while maintaining team collaboration! 🔒
