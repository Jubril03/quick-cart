import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  ShoppingBag,
  Receipt,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
  Lock,
  Store,
  FileText,
  AlertCircle,
  Share2,
  Phone,
  User,
  ExternalLink,
  Search,
  MapPin,
  Navigation,
  Clock,
  Truck,
  ArrowRight,
  X,
  Copy,
  Check,
  Filter,
  Bell,
  BellRing,
  HelpCircle,
  Scale,
  CreditCard,
  ShieldCheck,
  Info,
  History,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  Utensils
} from 'lucide-react';
import { CATALOG, formatNaira } from './catalogData.ts';
import { SAMPLE_PHOTOS, convertToRasterBase64, SamplePhoto } from './utils/imageHelper.ts';
import { STORE_BRANCHES, DELIVERY_ZONES, reverseGeocodeCoordinates } from './locationData.ts';
import { CatalogItem, CompletedOrder, ParseApiResponse, OrderLocation, PaymentMethodType, PriceTrendDirection } from './types.ts';
import { OrderTimeline, OrderStatusPill, OrderStatus } from './components/OrderTimeline.tsx';
import { NotificationToast, AppNotification, playNotificationChime } from './components/NotificationToast.tsx';
import { StoreInfoModal } from './components/StoreInfoModal.tsx';
import { UnitGuideModal } from './components/UnitGuideModal.tsx';
import { CustomerOrderTrackerModal } from './components/CustomerOrderTrackerModal.tsx';
import { DeliveryZonesModal } from './components/DeliveryZonesModal.tsx';
import { FaqSection } from './components/FaqSection.tsx';
import { MyOrdersModal } from './components/MyOrdersModal.tsx';
import { PriceTrendBadge, PriceTrendsFilterBar, PriceTrendModal } from './components/PriceTrends.tsx';
import { FoodTimetableSection } from './components/FoodTimetableSection.tsx';
import { BudgetAssistant } from './components/BudgetAssistant.tsx';

const STORAGE_ORDERS_KEY = 'quickcart_orders_v5';
const STORAGE_CART_KEY = 'quickcart_active_cart_v4';
const STORAGE_NOTIFICATIONS_KEY = 'quickcart_notifications_v1';

// Sample initial seed orders in Moniya & Ibadan to showcase the visual timeline in all stages
const INITIAL_SEED_ORDERS: CompletedOrder[] = [
  {
    id: 'ORD-104',
    orderNumber: 104,
    createdAt: 'Today, 11:42 AM',
    customerName: 'Amina Bello',
    customerPhone: '0802 345 6789',
    sourceType: 'photo',
    transcription: '✓ 1 carton indomie, 1 bag rice 5kg, 2kg ijebu garri, 3 tin peak milk',
    items: [
      { catalogId: 'indomie_carton', name: 'Indomie Instant Noodles (Carton - 40pcs)', quantity: 1, price: 9500, total: 9500 },
      { catalogId: 'rice_5kg', name: 'Rice (5kg Bag)', quantity: 1, price: 8500, total: 8500 },
      { catalogId: 'garri_1kg', name: 'Ijebu Garri (1kg)', quantity: 2, price: 1200, total: 2400 },
      { catalogId: 'peak_milk_tin', name: 'Peak Evaporated Milk (Tin 160g)', quantity: 3, price: 1500, total: 4500 }
    ],
    subtotal: 24900,
    deliveryFee: 400,
    total: 25300,
    location: {
      type: 'delivery',
      zoneId: 'zone_moniya',
      area: 'Moniya Central, Train Station & Akinyele',
      address: 'Plot 18, Moniya Train Station Road, Moniya, Ibadan',
      landmark: 'Opposite Railway Quarters, Moniya',
      deliveryFee: 400,
      estimatedTime: '10 to 20 mins'
    },
    status: 'Received',
    notes: 'Urgent order before lunch rush'
  },
  {
    id: 'ORD-098',
    orderNumber: 98,
    createdAt: 'Yesterday, 04:30 PM',
    customerName: 'Amina Bello',
    customerPhone: '0802 345 6789',
    sourceType: 'manual',
    transcription: 'Weekly grocery restock: indomie carton, peak milk, rice, brown beans',
    items: [
      { catalogId: 'indomie_carton', name: 'Indomie Instant Noodles (Carton - 40pcs)', quantity: 1, price: 9500, total: 9500 },
      { catalogId: 'rice_5kg', name: 'Rice (5kg Bag)', quantity: 1, price: 8500, total: 8500 },
      { catalogId: 'peak_milk_tin', name: 'Peak Evaporated Milk (Tin 160g)', quantity: 4, price: 1500, total: 6000 },
      { catalogId: 'beans_1kg', name: 'Brown Beans (1kg)', quantity: 2, price: 2200, total: 4400 }
    ],
    subtotal: 28400,
    deliveryFee: 400,
    total: 28800,
    location: {
      type: 'delivery',
      zoneId: 'zone_moniya',
      area: 'Moniya Central, Train Station & Akinyele',
      address: 'Plot 18, Moniya Train Station Road, Moniya, Ibadan',
      landmark: 'Opposite Railway Quarters, Moniya',
      deliveryFee: 400,
      estimatedTime: 'Delivered'
    },
    status: 'Delivered',
    notes: 'Delivered successfully to Moniya residence'
  },
  {
    id: 'ORD-103',
    orderNumber: 103,
    createdAt: 'Today, 11:15 AM',
    customerName: 'Chidi Okonkwo',
    customerPhone: '0803 890 1234',
    sourceType: 'text',
    transcription: '1 bottle kings veg oil, 2 spaghetti, 1 box st louis sugar',
    items: [
      { catalogId: 'veg_oil_1l', name: 'Kings Vegetable Oil (1L)', quantity: 1, price: 2800, total: 2800 },
      { catalogId: 'spaghetti_500g', name: 'Golden Penny Spaghetti (500g)', quantity: 2, price: 1100, total: 2200 },
      { catalogId: 'sugar_500g', name: 'St. Louis Cube Sugar (500g Box)', quantity: 1, price: 900, total: 900 }
    ],
    subtotal: 5900,
    deliveryFee: 500,
    total: 6400,
    location: {
      type: 'delivery',
      zoneId: 'zone_ojoo',
      area: 'Ojoo, Shasha & Akingbile',
      address: 'Old Barracks Road, Near Ojoo Interchange, Ibadan',
      landmark: 'Behind Ojoo Central Market',
      deliveryFee: 500,
      estimatedTime: '15 to 25 mins'
    },
    status: 'Packing',
    notes: 'Packing bags from shelves'
  },
  {
    id: 'ORD-102',
    orderNumber: 102,
    createdAt: 'Today, 10:30 AM',
    customerName: 'Oluwaseun Davies',
    customerPhone: '0805 678 9012',
    sourceType: 'photo',
    transcription: '✓ 1 crate of eggs, 2 peak milk, 1 family sliced bread',
    items: [
      { catalogId: 'eggs_crate', name: 'Farm Fresh Eggs (Crate of 30)', quantity: 1, price: 4500, total: 4500 },
      { catalogId: 'peak_milk_tin', name: 'Peak Evaporated Milk (Tin 160g)', quantity: 2, price: 1500, total: 3000 },
      { catalogId: 'sliced_bread', name: 'Fresh Special Sliced Bread (Family Loaf)', quantity: 1, price: 1800, total: 1800 }
    ],
    subtotal: 9300,
    deliveryFee: 0,
    total: 9300,
    location: {
      type: 'pickup',
      branchId: 'branch_moniya',
      branchName: 'QuickCart (Moniya Flagship Ibadan)',
      area: 'Moniya',
      address: 'Plot 12, Oyo-Ibadan Expressway, Moniya Central (Opposite Train Station Road), Moniya, Ibadan, Oyo State',
      deliveryFee: 0,
      estimatedTime: 'Ready for Pickup at Moniya Store'
    },
    status: 'Ready for Pickup',
    notes: 'Customer arriving at Moniya store shortly for pickup'
  },
  {
    id: 'ORD-101',
    orderNumber: 101,
    createdAt: 'Today, 09:10 AM',
    customerName: 'Zainab Danjuma',
    customerPhone: '0810 112 2334',
    sourceType: 'text',
    transcription: '2 bags of rice 5kg and 1 carton indomie',
    items: [
      { catalogId: 'rice_5kg', name: 'Rice (5kg Bag)', quantity: 2, price: 8500, total: 17000 },
      { catalogId: 'indomie_carton', name: 'Indomie Instant Noodles (Carton - 40pcs)', quantity: 1, price: 9500, total: 9500 }
    ],
    subtotal: 26500,
    deliveryFee: 900,
    total: 27400,
    location: {
      type: 'delivery',
      zoneId: 'zone_bodija',
      area: 'Bodija (Old & New Bodija) & Housing',
      address: '14 Osuntokun Avenue, Old Bodija, Ibadan',
      landmark: 'Near Bodija Market Junction',
      deliveryFee: 900,
      estimatedTime: '25 to 35 mins'
    },
    status: 'Delivered',
    notes: 'Handed over by dispatch rider'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'catalog' | 'admin'>('shop');
  const [inputMode, setInputMode] = useState<'photo' | 'text'>('photo');

  // Input states
  const [textInput, setTextInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<{
    dataUrl: string;
    name: string;
    sampleId?: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active Cart: { [catalogId]: quantity }
  const [cart, setCart] = useState<{ [catalogId: string]: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // AI response metadata
  const [lastParseResult, setLastParseResult] = useState<ParseApiResponse | null>(null);

  // Customer Checkout Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('pay_on_delivery');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  // Info & Help Modals
  const [isStoreInfoOpen, setIsStoreInfoOpen] = useState(false);
  const [isUnitGuideOpen, setIsUnitGuideOpen] = useState(false);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [isDeliveryZonesOpen, setIsDeliveryZonesOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);

  // LOCATION & FULFILLMENT STATE
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(STORE_BRANCHES[0].id);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(DELIVERY_ZONES[0].id);
  const [streetAddress, setStreetAddress] = useState<string>('');
  const [landmark, setLandmark] = useState<string>('');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);

  // Orders State (initialized with seed orders if none exist)
  const [orders, setOrders] = useState<CompletedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_SEED_ORDERS;
    } catch {
      return INITIAL_SEED_ORDERS;
    }
  });

  const [confirmedOrder, setConfirmedOrder] = useState<CompletedOrder | null>(null);
  const [showOrderTimetable, setShowOrderTimetable] = useState<boolean>(false);

  // Admin lock & filter
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState<'All' | OrderStatus>('All');

  // Catalog search & filter
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTrendFilter, setSelectedTrendFilter] = useState<'all' | PriceTrendDirection>('all');
  const [inspectedTrendItem, setInspectedTrendItem] = useState<CatalogItem | null>(null);
  const [stockAlert, setStockAlert] = useState<{ itemId: string; message: string } | null>(null);

  // Mock Browser Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTIFICATIONS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeToasts, setActiveToasts] = useState<AppNotification[]>([]);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  // Save notifications to storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.error(e);
    }
  }, [notifications]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Save orders to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  // Location helpers
  const currentBranch = STORE_BRANCHES.find((b) => b.id === selectedBranchId) || STORE_BRANCHES[0];
  const currentZone = DELIVERY_ZONES.find((z) => z.id === selectedZoneId) || DELIVERY_ZONES[0];
  const deliveryFee = fulfillmentType === 'delivery' ? currentZone.fee : 0;

  // Calculate cart items & totals
  const cartEntries = Object.entries(cart).filter(([_, qty]) => qty > 0);
  const cartItems = cartEntries
    .map(([id, qty]) => {
      const item = CATALOG.find((c) => c.id === id);
      if (!item) return null;
      return {
        ...item,
        quantity: qty,
        lineTotal: item.price * qty,
      };
    })
    .filter(Boolean) as (CatalogItem & { quantity: number; lineTotal: number })[];

  const cartSubtotal = cartItems.reduce((acc, curr) => acc + curr.lineTotal, 0);
  const orderGrandTotal = cartSubtotal + deliveryFee;
  const cartItemCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  // Cart modifiers with Live Stock Enforcement
  const updateQty = (id: string, delta: number) => {
    const targetItem = CATALOG.find((c) => c.id === id);
    const maxStock = targetItem?.stockCount ?? 999;

    if (maxStock <= 0) {
      setStockAlert({
        itemId: id,
        message: `"${targetItem?.name || 'This item'}" is currently out of stock.`,
      });
      setTimeout(() => setStockAlert(null), 3000);
      return;
    }

    setCart((prev) => {
      const current = prev[id] || 0;
      if (delta > 0 && current >= maxStock) {
        setStockAlert({
          itemId: id,
          message: `Only ${maxStock} in stock for "${targetItem?.name}". Maximum stock reached.`,
        });
        setTimeout(() => setStockAlert(null), 3000);
        return prev;
      }
      const next = Math.min(maxStock, Math.max(0, current + delta));
      const updated = { ...prev };
      if (next === 0) {
        delete updated[id];
      } else {
        updated[id] = next;
      }
      return updated;
    });
  };

  const removeItem = (id: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  };

  const clearCart = () => {
    setCart({});
    setLastParseResult(null);
    setSelectedImage(null);
    setTextInput('');
  };

  // Reorder handlers for My Orders modal with stock validation
  const handleAddToCartFromModal = (item: CatalogItem, quantity: number = 1) => {
    if ((item.stockCount ?? 0) <= 0) {
      setStockAlert({
        itemId: item.id,
        message: `"${item.name}" is currently out of stock at all market stalls.`,
      });
      setTimeout(() => setStockAlert(null), 3000);
      return;
    }
    updateQty(item.id, quantity);
    playNotificationChime();
  };

  const handleReorderEntireOrder = (order: CompletedOrder) => {
    setCart((prev) => {
      const updated = { ...prev };
      order.items.forEach((item) => {
        updated[item.catalogId] = (updated[item.catalogId] || 0) + item.quantity;
      });
      return updated;
    });
    playNotificationChime();
  };

  const handleReorderFrequentItems = (items: { catalogItem: CatalogItem; quantity: number }[]) => {
    setCart((prev) => {
      const updated = { ...prev };
      items.forEach(({ catalogItem, quantity }) => {
        updated[catalogItem.id] = (updated[catalogItem.id] || 0) + quantity;
      });
      return updated;
    });
    playNotificationChime();
  };

  // Status Updater with Mock Browser Notification trigger
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    // Trigger mock browser notification when changed to 'Ready for Pickup' or 'Delivered'
    if (
      targetOrder &&
      targetOrder.status !== newStatus &&
      (newStatus === 'Ready for Pickup' || newStatus === 'Delivered')
    ) {
      const isDelivered = newStatus === 'Delivered';
      const isPickup = targetOrder.location?.type === 'pickup';

      const title = isDelivered
        ? `Order #${targetOrder.orderNumber} Delivered! 🎉`
        : isPickup
        ? `Order #${targetOrder.orderNumber} is Ready for Pickup! 🛍️`
        : `Order #${targetOrder.orderNumber} is Ready for Dispatch! 🛵`;

      const body = isDelivered
        ? `Your groceries have been delivered to ${targetOrder.location?.address || 'your delivery address'}. Thank you for shopping with QuickCart!`
        : isPickup
        ? `Your groceries are packed and awaiting pickup at ${targetOrder.location?.branchName || 'the store'}!`
        : `Your order is packed and dispatched for delivery to ${targetOrder.location?.area || 'your area'}!`;

      const newNotif: AppNotification = {
        id: 'NOTIF-' + Date.now(),
        orderNumber: targetOrder.orderNumber,
        title,
        body,
        status: newStatus,
        createdAt: 'Just now',
        read: false,
      };

      // Play pleasant audio chime
      playNotificationChime();

      // Show floating browser notification toast
      setActiveToasts((prev) => [newNotif, ...prev]);

      // Add to notifications list
      setNotifications((prev) => [newNotif, ...prev]);
    }
  };

  // GPS Current Location Detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatusMsg('Geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingGps(true);
    setGpsStatusMsg('Accessing device GPS...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsCoordinates({ lat: latitude, lon: longitude });
        setGpsStatusMsg('Coordinates found! Resolving street & neighborhood...');

        const geoResult = await reverseGeocodeCoordinates(latitude, longitude);
        setIsDetectingGps(false);

        if (geoResult) {
          setStreetAddress(geoResult.address);
          setGpsStatusMsg(`📍 Found: ${geoResult.area}, ${geoResult.city}`);

          const lowerAddr = (geoResult.address + ' ' + geoResult.area).toLowerCase();
          const matchedZone = DELIVERY_ZONES.find((z) =>
            z.name.toLowerCase().split(/[,&]/).some((part) => lowerAddr.includes(part.trim()))
          );
          if (matchedZone) {
            setSelectedZoneId(matchedZone.id);
          }
        } else {
          setGpsStatusMsg(`📍 Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
        }
      },
      (err) => {
        setIsDetectingGps(false);
        console.warn('Geolocation error:', err);
        setGpsStatusMsg('Could not detect location automatically. Please select your neighborhood below.');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Handle Photo File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedImage({
        dataUrl: result,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  // Handle Sample Photo Selection
  const handleSelectSamplePhoto = (sample: SamplePhoto) => {
    setErrorMsg(null);
    setSelectedImage({
      dataUrl: sample.dataUrl,
      name: sample.title,
      sampleId: sample.id,
    });
  };

  // Process through /api/parse
  const handleParse = async () => {
    setErrorMsg(null);
    if (inputMode === 'photo' && !selectedImage) {
      setErrorMsg('Please snap a photo or choose a sample grocery list above.');
      return;
    }
    if (inputMode === 'text' && !textInput.trim()) {
      setErrorMsg('Please enter your grocery list text or click an example.');
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Reading grocery items...');

    try {
      let payloadImage: { data: string; mimeType: string } | undefined = undefined;

      if (inputMode === 'photo' && selectedImage) {
        setProcessingStatus('Pre-processing photo & reading handwriting...');
        payloadImage = await convertToRasterBase64(selectedImage.dataUrl);
      }

      setProcessingStatus('Matching items against supermarket catalog & calculating prices...');

      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputMode === 'text' ? textInput : undefined,
          image: payloadImage,
        }),
      });

      const data: ParseApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error((data as any).error || 'Failed to parse grocery list.');
      }

      setLastParseResult(data);

      setCart((prev) => {
        const next = { ...prev };
        const outOfStockItems: string[] = [];
        const cappedItems: string[] = [];

        for (const [id, qty] of Object.entries(data.cart)) {
          const item = CATALOG.find((c) => c.id === id);
          const maxStock = item?.stockCount ?? 999;
          if (maxStock <= 0) {
            outOfStockItems.push(item?.name || id);
            continue;
          }
          const current = next[id] || 0;
          const allowed = Math.min(maxStock - current, qty);
          if (allowed > 0) {
            next[id] = current + allowed;
            if (allowed < qty) {
              cappedItems.push(`${item?.name || id} (capped at ${maxStock} in stock)`);
            }
          } else {
            cappedItems.push(`${item?.name || id} (already at max stock ${maxStock})`);
          }
        }

        if (outOfStockItems.length > 0) {
          setErrorMsg(`Stock Notice: ${outOfStockItems.join(', ')} is currently out of stock and was not added.`);
        } else if (cappedItems.length > 0) {
          setErrorMsg(`Stock Notice: ${cappedItems.join(', ')}.`);
        }

        return next;
      });

      setProcessingStatus('');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error communicating with AI parser. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Confirm order
  const handleConfirmOrder = () => {
    if (cartItems.length === 0) {
      setErrorMsg('Your cart is empty. Add items first.');
      return;
    }

    if (fulfillmentType === 'delivery' && !streetAddress.trim()) {
      setErrorMsg('Please enter your delivery street address or landmark.');
      return;
    }

    const orderLocation: OrderLocation =
      fulfillmentType === 'pickup'
        ? {
            type: 'pickup',
            branchId: currentBranch.id,
            branchName: currentBranch.name,
            area: currentBranch.area,
            address: currentBranch.address,
            deliveryFee: 0,
            estimatedTime: 'Ready in 15 mins',
          }
        : {
            type: 'delivery',
            zoneId: currentZone.id,
            area: currentZone.name,
            address: streetAddress.trim(),
            landmark: landmark.trim() || undefined,
            latitude: gpsCoordinates?.lat,
            longitude: gpsCoordinates?.lon,
            deliveryFee: currentZone.fee,
            estimatedTime: currentZone.estimatedMinutes,
            detectedViaGps: !!gpsCoordinates,
          };

    const newOrderNumber = orders.length > 0 ? Math.max(...orders.map((o) => o.orderNumber)) + 1 : 105;
    const newOrder: CompletedOrder = {
      id: 'ORD-' + Date.now(),
      orderNumber: newOrderNumber,
      createdAt: 'Just now',
      customerName: customerName.trim() || 'Valued Customer',
      customerPhone: customerPhone.trim() || undefined,
      sourceType: selectedImage ? 'photo' : 'text',
      transcription: lastParseResult?.transcription,
      items: cartItems.map((i) => ({
        catalogId: i.id,
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        total: i.lineTotal,
      })),
      subtotal: cartSubtotal,
      deliveryFee,
      total: orderGrandTotal,
      location: orderLocation,
      status: 'Received',
      paymentMethod,
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      notes:
        fulfillmentType === 'delivery'
          ? `Delivery to ${currentZone.name}: ${streetAddress}${landmark ? ` (Landmark: ${landmark})` : ''}`
          : `Pickup at ${currentBranch.name}`,
    };

    if (customerPhone.trim()) {
      try {
        localStorage.setItem('quickcart_saved_customer_phone', customerPhone.trim());
      } catch (e) {
        console.error(e);
      }
    }

    setOrders((prev) => [newOrder, ...prev]);
    setConfirmedOrder(newOrder);
    setCart({});
  };

  // Payment method human-readable label
  const getPaymentMethodLabel = (method?: PaymentMethodType) => {
    switch (method) {
      case 'bank_transfer':
        return 'Instant Bank Transfer (OPay / GTBank)';
      case 'card_pos':
        return 'POS Card Terminal on Delivery';
      case 'pay_on_delivery':
      default:
        return 'Cash on Delivery';
    }
  };

  // WhatsApp order share format
  const generateWhatsAppMessage = (order: CompletedOrder) => {
    const loc = order.location;
    const locationLines =
      loc.type === 'pickup'
        ? [
            `🏪 *STORE PICKUP:*`,
            `Branch: ${loc.branchName}`,
            `Address: ${loc.address}`,
            `ETA: ${loc.estimatedTime}`,
          ]
        : [
            `🛵 *HOME DELIVERY:*`,
            `Zone: ${loc.area}`,
            `Address: ${loc.address}`,
            loc.landmark ? `Landmark: ${loc.landmark}` : '',
            loc.latitude && loc.longitude
              ? `GPS: https://maps.google.com/?q=${loc.latitude},${loc.longitude}`
              : '',
            `Delivery ETA: ${loc.estimatedTime}`,
          ];

    const lines = [
      `🛒 *QuickCart Order #${order.orderNumber}*`,
      `Customer: ${order.customerName}`,
      order.customerPhone ? `Phone: ${order.customerPhone}` : '',
      `Payment: ${getPaymentMethodLabel(order.paymentMethod)}`,
      order.deliveryInstructions ? `Instructions: ${order.deliveryInstructions}` : '',
      `Status: ${order.status}`,
      '',
      ...locationLines.filter(Boolean),
      '',
      `*ORDER ITEMS:*`,
      ...order.items.map((i) => `• ${i.quantity}x ${i.name}: ${formatNaira(i.total)}`),
      '',
      `Items Subtotal: ${formatNaira(order.subtotal)}`,
      order.deliveryFee > 0 ? `Delivery Fee: ${formatNaira(order.deliveryFee)}` : `Delivery: FREE (Pickup)`,
      `Packaging: FREE`,
      `*GRAND TOTAL: ${formatNaira(order.total)}*`,
      '',
      order.paymentMethod === 'bank_transfer'
        ? `*BANK TRANSFER DETAILS:* OPay: 8155379789 or GTB: 0561627855 (QuickCart Nig Ltd) - Ref: ORD-${order.orderNumber}`
        : '',
      `_Sent via QuickCart Moniya, Ibadan_`,
    ];

    return encodeURIComponent(lines.filter(Boolean).join('\n'));
  };

  const categories = ['All', 'Grains & Staples', 'Noodles & Pasta', 'Cooking & Spices', 'Breakfast & Dairy', 'Drinks & Water', 'Household'];

  const filteredCatalog = CATALOG.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      item.aliases.some((a) => a.toLowerCase().includes(catalogSearch.toLowerCase())) ||
      (item.sellerName && item.sellerName.toLowerCase().includes(catalogSearch.toLowerCase()));
    const matchesTrend =
      selectedTrendFilter === 'all' || item.priceTrend?.direction === selectedTrendFilter;
    return matchesCategory && matchesSearch && matchesTrend;
  });

  // Admin filtered orders by status
  const filteredOrders = orders.filter((o) => {
    if (adminStatusFilter === 'All') return true;
    return o.status === adminStatusFilter;
  });

  const countByStatus = {
    All: orders.length,
    Received: orders.filter((o) => o.status === 'Received').length,
    Packing: orders.filter((o) => o.status === 'Packing').length,
    'Ready for Pickup': orders.filter((o) => o.status === 'Ready for Pickup').length,
    Delivered: orders.filter((o) => o.status === 'Delivered').length,
  };

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col font-sans selection:bg-black selection:text-white">
      {/* Minimalist Monochrome Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 transition-all">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center text-white shrink-0 transition-transform duration-200 hover:scale-105">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl text-black tracking-tight">QuickCart</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsMyOrdersOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-black bg-white text-zinc-900 text-xs font-semibold transition-all cursor-pointer active:scale-95"
              title="View previous grocery orders & reorder frequent items"
            >
              <History className="w-3.5 h-3.5" />
              <span>My Orders</span>
            </button>

            <button
              onClick={() => setIsOrderTrackerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-black bg-white text-zinc-900 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
              title="Track existing order"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Track</span>
            </button>

            {cartItemCount > 0 && (
              <button
                onClick={() => setActiveTab('shop')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black text-white text-xs font-semibold hover:bg-zinc-800 transition-all active:scale-95 cursor-pointer"
              >
                <span>{cartItemCount}</span>
                <span className="text-zinc-400">·</span>
                <span>{formatNaira(cartSubtotal)}</span>
              </button>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                className={`relative p-2 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                  notifications.filter((n) => !n.read).length > 0
                    ? 'border-black bg-zinc-100 text-black'
                    : 'border-zinc-200 bg-white hover:border-black text-zinc-600 hover:text-black'
                }`}
                title="Notifications"
              >
                {notifications.filter((n) => !n.read).length > 0 ? (
                  <BellRing className="w-4 h-4 text-black" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
                {notifications.filter((n) => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center">
                    {notifications.filter((n) => !n.read).length}
                  </span>
                )}
              </button>

              {showNotificationMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-zinc-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-100 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-black" />
                      <span className="font-bold text-xs text-black">
                        Notifications
                      </span>
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={() => {
                          setNotifications([]);
                          setShowNotificationMenu(false);
                        }}
                        className="text-[11px] text-zinc-500 hover:text-black transition cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-400">
                      No notifications yet. Order status updates will appear here.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 hover:border-black transition text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-black">{notif.title}</span>
                            <span className="text-[10px] text-zinc-400">{notif.createdAt}</span>
                          </div>
                          <p className="text-[11px] text-zinc-600 leading-snug">{notif.body}</p>
                          <div className="pt-1 flex justify-end">
                            <button
                              onClick={() => {
                                const ord = orders.find((o) => o.orderNumber === notif.orderNumber);
                                if (ord) setConfirmedOrder(ord);
                                setShowNotificationMenu(false);
                              }}
                              className="text-[10px] font-bold text-black underline cursor-pointer"
                            >
                              View Order #{notif.orderNumber} &rarr;
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Tab Navigation */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between border-t border-zinc-100 overflow-x-auto text-sm">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('shop')}
              className={`flex items-center gap-2 py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'shop'
                  ? 'border-black text-black'
                  : 'border-transparent text-zinc-500 hover:text-black'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Order</span>
            </button>

            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-2 py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'catalog'
                  ? 'border-black text-black'
                  : 'border-transparent text-zinc-500 hover:text-black'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Catalog ({CATALOG.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'admin'
                  ? 'border-black text-black'
                  : 'border-transparent text-zinc-500 hover:text-black'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Dispatch</span>
              {orders.length > 0 && (
                <span className="text-[10px] font-bold text-zinc-500">({orders.length})</span>
              )}
            </button>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs text-zinc-500">
            <button
              onClick={() => setIsUnitGuideOpen(true)}
              className="hover:text-black transition cursor-pointer font-medium"
            >
              Unit Guide
            </button>
            <span className="text-zinc-300">·</span>
            <button
              onClick={() => setIsDeliveryZonesOpen(true)}
              className="hover:text-black transition cursor-pointer font-medium"
            >
              Delivery Zones
            </button>
            <span className="text-zinc-300">·</span>
            <button
              onClick={() => setIsStoreInfoOpen(true)}
              className="hover:text-black transition cursor-pointer font-medium"
            >
              Accounts & Hubs
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* TAB 1: SHOP & ORDER FLOW */}
        {activeTab === 'shop' && (
          <div className="space-y-8">
            {/* Editorial Monochrome Hero */}
            <div className="space-y-3 pb-2">
              <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Moniya · Bodija · Ojoo · Direct Open-Market Bridge
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-black tracking-tight leading-[1.08] max-w-2xl">
                Snap your list. <br />
                Get market prices instantly.
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
                QuickCart connects buyers directly to verified market stalls in Ibadan.
                <br />
                Upload a handwritten note or type in English or Pidgin to build your order at real stall prices.
              </p>
            </div>

            {/* Input Selection Card: Photo vs Text */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 mb-5">
                <div className="flex bg-zinc-100 p-1 rounded-lg">
                  <button
                    onClick={() => setInputMode('photo')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                      inputMode === 'photo'
                        ? 'bg-black text-white'
                        : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Photo</span>
                  </button>
                  <button
                    onClick={() => setInputMode('text')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                      inputMode === 'text'
                        ? 'bg-black text-white'
                        : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Type List</span>
                  </button>
                </div>

                {cartItemCount > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs text-zinc-500 hover:text-black flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Cart</span>
                  </button>
                )}
              </div>

              {/* PHOTO MODE */}
              {inputMode === 'photo' && (
                <div className="space-y-4">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition ${
                      selectedImage
                        ? 'border-black bg-zinc-50'
                        : 'border-zinc-300 hover:border-black hover:bg-zinc-50/70'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {selectedImage ? (
                      <div className="flex flex-col sm:flex-row items-center gap-5 justify-center">
                        <div className="relative group">
                          <img
                            src={selectedImage.dataUrl}
                            alt="Uploaded grocery note"
                            className="w-36 h-36 object-cover rounded-xl border border-zinc-200"
                          />
                          {isProcessing && (
                            <div className="absolute inset-0 bg-black/10 rounded-xl overflow-hidden pointer-events-none">
                              <div className="w-full h-0.5 bg-black absolute animate-scan" />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(null);
                            }}
                            className="absolute -top-2 -right-2 bg-black text-white rounded-full p-1 hover:bg-zinc-800 transition cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-left space-y-1">
                          <div className="font-semibold text-black text-sm">
                            {selectedImage.name}
                          </div>
                          <p className="text-xs text-zinc-500">
                            Ready to read. Tap to swap photo or press &ldquo;Build Order&rdquo; below.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="w-11 h-11 mx-auto rounded-xl bg-zinc-100 text-black flex items-center justify-center">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div className="font-semibold text-black text-sm">
                          Upload or snap a handwritten list
                        </div>
                        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                          Works with paper notes, lined sheets, or old receipts.
                        </p>
                        <div className="pt-2">
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black bg-white text-black text-xs font-semibold hover:bg-black hover:text-white transition">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Choose Photo</span>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TEXT MODE */}
              {inputMode === 'text' && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Enter your list (English or Pidgin):
                  </label>
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="e.g. 2 congo rice, 1 carton indomie, 1 crate eggs, 2 peak milk"
                    rows={4}
                    className="w-full p-3.5 text-sm rounded-xl border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-black focus:border-black bg-zinc-50/50 text-black placeholder:text-zinc-400"
                  />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                    <span>Try:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTextInput('2 congo of rice, 1 carton indomie, 1 tomato paste and 1 crate of eggs')
                      }
                      className="hover:text-black underline underline-offset-2 cursor-pointer"
                    >
                      Staples list
                    </button>
                    <span className="text-zinc-300">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTextInput('Abeg give me 1 carton indomie, 1 congo of beans, 2kg ijebu garri and 3 peak milk')
                      }
                      className="hover:text-black underline underline-offset-2 cursor-pointer"
                    >
                      Pidgin example
                    </button>
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-zinc-500">
                  {inputMode === 'photo'
                    ? selectedImage
                      ? 'Photo selected and ready'
                      : 'Select a photo to begin'
                    : textInput.trim()
                    ? 'Ready to match items'
                    : 'Type items to begin'}
                </span>

                <button
                  type="button"
                  onClick={handleParse}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-lg bg-black hover:bg-zinc-800 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{processingStatus || 'Reading list...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{inputMode === 'photo' ? 'Read & Build Bill' : 'Build Order'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {errorMsg && (
                <div className="mt-4 p-3 rounded-lg bg-zinc-100 border border-zinc-300 text-zinc-900 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Parse Result Summary */}
            {lastParseResult && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="font-bold text-sm text-black">
                      {lastParseResult.summary}
                    </div>

                    {lastParseResult.transcription && (
                      <div className="text-xs text-zinc-700 bg-white rounded-lg p-2.5 border border-zinc-200 font-mono">
                        {lastParseResult.transcription}
                      </div>
                    )}

                    {lastParseResult.unmatchedNotes && lastParseResult.unmatchedNotes.length > 0 && (
                      <div className="text-xs text-zinc-700 bg-white rounded-lg p-2.5 border border-zinc-300 flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-black" />
                        <div>
                          <span className="font-semibold text-black">Not found: </span>
                          {lastParseResult.unmatchedNotes.join('; ')}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* GENERATED BILL / ORDER SUMMARY & LOCATION SELECTION */}
            <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Receipt className="w-5 h-5 text-black" />
                  <div>
                    <h2 className="font-bold text-base text-black tracking-tight">Your Order & Bill</h2>
                    <p className="text-xs text-zinc-500">
                      Review items, choose delivery zone or pickup hub
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Total</div>
                  <div className="text-xl font-extrabold text-black tracking-tight">{formatNaira(orderGrandTotal)}</div>
                </div>
              </div>

              {cartItems.length === 0 ? (
                <div className="p-10 text-center text-zinc-500 space-y-2.5">
                  <ShoppingBag className="w-10 h-10 mx-auto text-zinc-300" />
                  <div className="font-semibold text-sm text-black">No items in your order yet</div>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    Upload a list above, or browse the catalog to add items directly.
                  </p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black bg-white text-black text-xs font-semibold hover:bg-black hover:text-white transition mt-2 cursor-pointer"
                  >
                    <span>Browse Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="p-5 sm:p-6 space-y-6">
                  {/* Table of Items */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-zinc-200 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          <th className="py-2.5 pr-2">Item</th>
                          <th className="py-2.5 px-2 text-right">Unit Price</th>
                          <th className="py-2.5 px-2 text-center">Qty</th>
                          <th className="py-2.5 pl-2 text-right">Total</th>
                          <th className="py-2.5 pl-2 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {cartItems.map((item) => (
                          <tr key={item.id} className="hover:bg-zinc-50/70 transition">
                            <td className="py-3 pr-2">
                              <div className="font-semibold text-zinc-900 text-sm">{item.name}</div>
                              <div className="text-xs text-zinc-400">{item.unit}</div>
                            </td>
                            <td className="py-3 px-2 text-right text-zinc-600 text-sm">
                              {formatNaira(item.price)}
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, -1)}
                                  className="w-7 h-7 rounded-md border border-zinc-300 bg-white text-black hover:bg-zinc-100 flex items-center justify-center transition cursor-pointer"
                                  title="Reduce quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center font-bold text-sm text-black">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, 1)}
                                  className="w-7 h-7 rounded-md border border-zinc-300 bg-white text-black hover:bg-zinc-100 flex items-center justify-center transition cursor-pointer"
                                  title="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 pl-2 text-right font-bold text-black text-sm">
                              {formatNaira(item.lineTotal)}
                            </td>
                            <td className="py-3 pl-2 text-right">
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="text-zinc-400 hover:text-black p-1 rounded-md transition cursor-pointer"
                                title="Remove item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* LOCATION & FULFILLMENT SECTION */}
                  <div className="bg-zinc-50 rounded-xl p-4 sm:p-5 border border-zinc-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-black" />
                        <span className="font-bold text-sm text-black">
                          Fulfillment & Location
                        </span>
                      </div>

                      {/* Delivery vs Pickup Toggle */}
                      <div className="flex bg-white border border-zinc-200 p-1 rounded-lg self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setFulfillmentType('delivery')}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                            fulfillmentType === 'delivery'
                              ? 'bg-black text-white'
                              : 'text-zinc-600 hover:text-black'
                          }`}
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Delivery</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFulfillmentType('pickup')}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                            fulfillmentType === 'pickup'
                              ? 'bg-black text-white'
                              : 'text-zinc-600 hover:text-black'
                          }`}
                        >
                          <Store className="w-3.5 h-3.5" />
                          <span>Pickup (Free)</span>
                        </button>
                      </div>
                    </div>

                    {/* HOME DELIVERY */}
                    {fulfillmentType === 'delivery' && (
                      <div className="space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-lg border border-zinc-200">
                          <div className="flex items-center gap-2">
                            <Navigation className="w-4 h-4 text-black shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-black">
                                Auto-detect location
                              </div>
                              <p className="text-[11px] text-zinc-500">
                                Use GPS to fill your street address and zone
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleDetectLocation}
                            disabled={isDetectingGps}
                            className="px-3 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                          >
                            {isDetectingGps ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>Detecting...</span>
                              </>
                            ) : (
                              <>
                                <Navigation className="w-3.5 h-3.5" />
                                <span>Detect</span>
                              </>
                            )}
                          </button>
                        </div>

                        {gpsStatusMsg && (
                          <div className="text-xs px-3 py-2 rounded-lg bg-white border border-zinc-200 text-zinc-800 font-medium flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                            <span>{gpsStatusMsg}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700 mb-1">
                              Delivery Zone
                            </label>
                            <select
                              value={selectedZoneId}
                              onChange={(e) => setSelectedZoneId(e.target.value)}
                              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white font-medium focus:ring-1 focus:ring-black focus:border-black focus:outline-none"
                            >
                              {DELIVERY_ZONES.map((zone) => (
                                <option key={zone.id} value={zone.id}>
                                  {zone.name} — {formatNaira(zone.fee)} ({zone.estimatedMinutes})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-zinc-700 mb-1">
                              Estimated Time & Fee
                            </label>
                            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-zinc-200 text-xs">
                              <span className="flex items-center gap-1.5 text-zinc-600 font-medium">
                                <Clock className="w-3.5 h-3.5 text-black" />
                                {currentZone.estimatedMinutes}
                              </span>
                              <span className="font-bold text-black">
                                {formatNaira(currentZone.fee)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700 mb-1">
                              Street Address / House No. *
                            </label>
                            <input
                              type="text"
                              value={streetAddress}
                              onChange={(e) => setStreetAddress(e.target.value)}
                              placeholder="e.g. Plot 15, Akinyele Secretariat Road, Moniya"
                              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white focus:ring-1 focus:ring-black focus:border-black focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-zinc-700 mb-1">
                              Landmark (Optional)
                            </label>
                            <input
                              type="text"
                              value={landmark}
                              onChange={(e) => setLandmark(e.target.value)}
                              placeholder="e.g. Near Moniya Train Station"
                              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white focus:ring-1 focus:ring-black focus:border-black focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STORE PICKUP */}
                    {fulfillmentType === 'pickup' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-zinc-700">
                          Choose Pickup Hub
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {STORE_BRANCHES.map((branch) => {
                            const isSelected = branch.id === selectedBranchId;
                            return (
                              <button
                                key={branch.id}
                                type="button"
                                onClick={() => setSelectedBranchId(branch.id)}
                                className={`p-3 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                                  isSelected
                                    ? 'border-black bg-white ring-1 ring-black'
                                    : 'border-zinc-200 bg-white hover:border-zinc-400'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs text-black">
                                      {branch.name}
                                    </span>
                                    {isSelected && (
                                      <Check className="w-4 h-4 text-black shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-[11px] text-zinc-500 mt-1">{branch.address}</p>
                                </div>
                                <div className="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between text-[10px] text-zinc-400">
                                  <span>{branch.operatingHours}</span>
                                  <span className="font-semibold text-black">FREE</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Customer Contact */}
                    <div className="border-t border-zinc-200 pt-3">
                      <span className="text-xs font-semibold text-zinc-700 block mb-2">
                        Contact & Delivery Note
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="relative">
                          <User className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                          />
                        </div>

                        <div className="relative">
                          <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                          <input
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="Phone / WhatsApp (e.g. 0803 123 4567)"
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <input
                          type="text"
                          value={deliveryInstructions}
                          onChange={(e) => setDeliveryInstructions(e.target.value)}
                          placeholder="Optional note (e.g. Call at the gate, separate food items)"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                        />
                      </div>
                    </div>

                    {/* PAYMENT METHOD SELECTION */}
                    <div className="border-t border-zinc-200 pt-3 space-y-2">
                      <span className="text-xs font-semibold text-zinc-700 block">
                        Payment Method
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('pay_on_delivery')}
                          className={`p-3 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                            paymentMethod === 'pay_on_delivery'
                              ? 'border-black bg-white ring-1 ring-black'
                              : 'border-zinc-200 bg-white hover:border-zinc-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-black">Cash on Delivery</span>
                            {paymentMethod === 'pay_on_delivery' && (
                              <Check className="w-3.5 h-3.5 text-black" />
                            )}
                          </div>
                          <span className="text-[11px] text-zinc-500 mt-1">
                            Pay rider on arrival
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('bank_transfer')}
                          className={`p-3 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                            paymentMethod === 'bank_transfer'
                              ? 'border-black bg-white ring-1 ring-black'
                              : 'border-zinc-200 bg-white hover:border-zinc-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-black">Bank Transfer</span>
                            {paymentMethod === 'bank_transfer' && (
                              <Check className="w-3.5 h-3.5 text-black" />
                            )}
                          </div>
                          <span className="text-[11px] text-zinc-500 mt-1">
                            OPay or GTBank
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card_pos')}
                          className={`p-3 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                            paymentMethod === 'card_pos'
                              ? 'border-black bg-white ring-1 ring-black'
                              : 'border-zinc-200 bg-white hover:border-zinc-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-black">POS on Delivery</span>
                            {paymentMethod === 'card_pos' && (
                              <Check className="w-3.5 h-3.5 text-black" />
                            )}
                          </div>
                          <span className="text-[11px] text-zinc-500 mt-1">
                            Swipe card with rider
                          </span>
                        </button>
                      </div>

                      {paymentMethod === 'bank_transfer' && (
                        <div className="mt-2 p-3.5 bg-white rounded-lg border border-zinc-300 text-xs text-zinc-800 space-y-2.5">
                          <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
                            <span className="font-bold text-black">Transfer Accounts</span>
                            <span className="text-[11px] text-zinc-500">QuickCart Nig Ltd</span>
                          </div>

                          <div className="flex items-center justify-between pt-0.5">
                            <div>
                              <span className="font-bold text-zinc-500 text-[10px] block uppercase">OPay</span>
                              <span className="font-mono font-bold text-sm text-black">8155379789</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText('8155379789');
                              }}
                              className="px-2.5 py-1 rounded-md border border-zinc-300 hover:bg-black hover:text-white text-black text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </button>
                          </div>

                          <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
                            <div>
                              <span className="font-bold text-zinc-500 text-[10px] block uppercase">Guaranty Trust Bank (GTB)</span>
                              <span className="font-mono font-bold text-sm text-black">0561627855</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText('0561627855');
                              }}
                              className="px-2.5 py-1 rounded-md border border-zinc-300 hover:bg-black hover:text-white text-black text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </button>
                          </div>

                          <p className="text-[11px] text-zinc-500">
                            Use your Order Number as payment reference.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detailed Billing Breakdown & Confirmation */}
                  <div className="pt-3 border-t border-zinc-200 space-y-4">
                    <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 text-xs space-y-2">
                      <div className="flex justify-between text-zinc-600">
                        <span>Subtotal ({cartItemCount} items)</span>
                        <span className="font-semibold text-black">{formatNaira(cartSubtotal)}</span>
                      </div>
                      <div className="flex justify-between text-zinc-600">
                        <span>
                          {fulfillmentType === 'delivery'
                            ? `Delivery (${currentZone.name})`
                            : `Pickup (${currentBranch.area})`}
                        </span>
                        <span className="font-semibold text-black">
                          {deliveryFee > 0 ? formatNaira(deliveryFee) : 'FREE'}
                        </span>
                      </div>
                      <div className="flex justify-between text-zinc-600">
                        <span>Packaging</span>
                        <span className="font-semibold text-black">FREE</span>
                      </div>
                      <div className="border-t border-zinc-200 pt-2.5 flex justify-between text-base font-extrabold text-black">
                        <span>Grand Total</span>
                        <span className="text-lg">{formatNaira(orderGrandTotal)}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <ShieldCheck className="w-4 h-4 text-black shrink-0" />
                        <span>Verified market stalls · Moniya dispatch</span>
                      </div>

                      <button
                        type="button"
                        onClick={handleConfirmOrder}
                        className="w-full sm:w-auto px-6 py-3 rounded-lg bg-black hover:bg-zinc-800 active:scale-[0.98] text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Place Order · {formatNaira(orderGrandTotal)}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Minimal Quick Reference Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setIsUnitGuideOpen(true)}
                className="p-5 rounded-2xl border border-zinc-200 bg-white hover:border-black text-left transition space-y-1.5 cursor-pointer group"
              >
                <div className="flex items-center gap-2 text-black font-bold text-xs">
                  <Scale className="w-4 h-4" />
                  <span>Market Unit Guide</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Congo (1.2kg), Derica (850g), Paint Rubber (4kg) and egg crates.
                </p>
                <span className="text-[11px] text-black font-semibold group-hover:underline inline-block pt-1">
                  View Table &rarr;
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsDeliveryZonesOpen(true)}
                className="p-5 rounded-2xl border border-zinc-200 bg-white hover:border-black text-left transition space-y-1.5 cursor-pointer group"
              >
                <div className="flex items-center gap-2 text-black font-bold text-xs">
                  <Truck className="w-4 h-4" />
                  <span>Delivery Zones</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Flat-rate dispatch across Moniya, Ojoo, Bodija, UI, Ring Road & Dugbe.
                </p>
                <span className="text-[11px] text-black font-semibold group-hover:underline inline-block pt-1">
                  View 11 Zones &rarr;
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsStoreInfoOpen(true)}
                className="p-5 rounded-2xl border border-zinc-200 bg-white hover:border-black text-left transition space-y-1.5 cursor-pointer group"
              >
                <div className="flex items-center gap-2 text-black font-bold text-xs">
                  <Store className="w-4 h-4" />
                  <span>Hubs & Accounts</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Hours (7:30 AM–9:30 PM), hotline +2348155379789, OPay & GTBank.
                </p>
                <span className="text-[11px] text-black font-semibold group-hover:underline inline-block pt-1">
                  View Details &rarr;
                </span>
              </button>
            </div>

            {/* Customer FAQ Accordion */}
            <FaqSection />
          </div>
        )}

        {/* TAB 2: STORE CATALOG & PRICE TRENDS */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-xl border border-zinc-200">
              <div>
                <h2 className="text-lg font-bold text-black tracking-tight">Catalog & Live Stock</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Open-market prices from verified sellers in Moniya, Bodija & Ojoo markets
                </p>
              </div>

              {/* Search */}
              <div className="relative min-w-[260px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search item or trader..."
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-black bg-white text-black placeholder:text-zinc-400"
                />
                {catalogSearch && (
                  <button
                    type="button"
                    onClick={() => setCatalogSearch('')}
                    className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-black"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Price Trends Filter Bar */}
            <PriceTrendsFilterBar
              activeTrendFilter={selectedTrendFilter}
              onSelectTrendFilter={setSelectedTrendFilter}
              items={CATALOG}
            />

            {/* Category Controls */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs p-1 bg-zinc-100 rounded-lg border border-zinc-200">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md font-semibold whitespace-nowrap transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-black text-white'
                      : 'text-zinc-600 hover:text-black hover:bg-zinc-200/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Catalog Grid */}
            {filteredCatalog.length === 0 ? (
              <div className="bg-white rounded-xl border border-zinc-200 p-8 text-center space-y-3">
                <Search className="w-8 h-8 mx-auto text-zinc-300" />
                <div className="font-bold text-sm text-black">No marketplace items found</div>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  No item matched &ldquo;{catalogSearch}&rdquo; with the selected filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogSearch('');
                    setSelectedCategory('All');
                    setSelectedTrendFilter('all');
                  }}
                  className="px-4 py-2 rounded-lg bg-black hover:bg-zinc-800 text-white font-semibold text-xs transition cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredCatalog.map((item) => {
                  const inCartQty = cart[item.id] || 0;
                  const isOutOfStock = (item.stockCount ?? 0) <= 0;
                  const isLowStock = !isOutOfStock && (item.stockCount ?? 0) <= 5;
                  const isMaxInCart = inCartQty >= (item.stockCount ?? 999);

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between transition-all duration-200 ${
                        isOutOfStock
                          ? 'bg-zinc-50 border-zinc-200 opacity-70'
                          : 'bg-white border-zinc-200 hover:border-black hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="space-y-2.5">
                        {/* Category & Stock Status */}
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-zinc-500 uppercase tracking-wider">{item.category}</span>

                          {isOutOfStock ? (
                            <span className="font-bold text-zinc-500 bg-zinc-200/70 px-2 py-0.5 rounded">
                              Out of Stock
                            </span>
                          ) : isLowStock ? (
                            <span className="font-bold text-white bg-black px-2 py-0.5 rounded">
                              {item.stockCount} left
                            </span>
                          ) : (
                            <span className="font-medium text-zinc-700 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                              {item.stockCount} in stock
                            </span>
                          )}
                        </div>

                        {/* Title and Trend Badge */}
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`font-bold text-sm leading-snug ${isOutOfStock ? 'text-zinc-500 line-through' : 'text-black'}`}>
                              {item.name}
                            </h3>
                            {item.priceTrend && (
                              <PriceTrendBadge
                                trend={item.priceTrend}
                                compact={true}
                                onClick={() => setInspectedTrendItem(item)}
                              />
                            )}
                          </div>

                          {/* Seller Marketplace Info */}
                          {item.sellerName && (
                            <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                              <Store className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span className="font-medium text-zinc-800">{item.sellerName}</span>
                              <span className="text-zinc-300">·</span>
                              <span className="text-zinc-500">{item.sellerLocation}</span>
                            </div>
                          )}
                        </div>

                        {item.marketEquivalents && (
                          <div className="text-[11px] text-zinc-700 font-medium bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded inline-block">
                            {item.marketEquivalents}
                          </div>
                        )}

                        {/* Price Trend comparison */}
                        {item.priceTrend && (
                          <button
                            type="button"
                            onClick={() => setInspectedTrendItem(item)}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 transition cursor-pointer"
                            title="View price comparison"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-zinc-500">
                                Last mo: <span className="font-semibold text-black">{formatNaira(item.previousMonthPrice || item.price)}</span>
                              </span>
                              <span className="text-black font-semibold text-[10px]">Compare &rarr;</span>
                            </div>
                          </button>
                        )}

                        <div className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                          <span>Unit: {item.unit}</span>
                          {item.popular && (
                            <>
                              <span className="text-zinc-300">·</span>
                              <span className="text-black font-semibold">Popular</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Price & Action */}
                      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                        <div>
                          <div className={`font-black text-sm ${isOutOfStock ? 'text-zinc-400' : 'text-black'}`}>
                            {formatNaira(item.price)}
                          </div>
                          {item.priceTrend?.direction === 'down' && !isOutOfStock && (
                            <div className="text-[10px] text-zinc-600 font-semibold">
                              Save {formatNaira(Math.abs(item.priceTrend.difference))}
                            </div>
                          )}
                        </div>

                        {isOutOfStock ? (
                          <button
                            type="button"
                            disabled
                            className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-400 text-xs font-semibold cursor-not-allowed border border-zinc-200"
                          >
                            Sold Out
                          </button>
                        ) : inCartQty > 0 ? (
                          <div className="flex items-center gap-1.5 bg-zinc-100 border border-zinc-300 rounded-lg p-1">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              className="w-6 h-6 rounded bg-white text-black hover:bg-zinc-200 flex items-center justify-center text-xs font-bold border border-zinc-200 transition cursor-pointer"
                              title="Decrease"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold text-black px-1">{inCartQty}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              disabled={isMaxInCart}
                              className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold transition ${
                                isMaxInCart
                                  ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                                  : 'bg-black text-white hover:bg-zinc-800 cursor-pointer'
                              }`}
                              title={isMaxInCart ? `Max available stock reached (${item.stockCount})` : 'Increase'}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold active:scale-95 transition flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: STORE ADMIN WITH ORDER PROGRESS TIMELINE */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            {!isAdminLoggedIn ? (
              <div className="max-w-md mx-auto bg-white rounded-xl border border-zinc-200 p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-zinc-100 border border-zinc-200 text-black mx-auto flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-black">Dispatch Login</h2>
                <p className="text-xs text-zinc-500 mt-1 mb-4">
                  Enter dispatcher passcode to manage incoming orders across partner stalls.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (adminPassword === 'admin123') {
                      setIsAdminLoggedIn(true);
                      setAdminLoginError('');
                    } else {
                      setAdminLoginError('Incorrect passcode. Demo passcode is admin123');
                    }
                  }}
                  className="space-y-3"
                >
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter passcode (admin123)"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-black text-black"
                  />

                  {adminLoginError && (
                    <div className="text-xs text-black font-semibold">{adminLoginError}</div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-black hover:bg-zinc-800 text-white font-semibold text-sm transition cursor-pointer"
                  >
                    Unlock Dashboard
                  </button>

                  <p className="text-[11px] text-zinc-400">Demo passcode: admin123</p>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Admin Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-zinc-200">
                  <div>
                    <h2 className="text-lg font-bold text-black">Order Operations</h2>
                    <p className="text-xs text-zinc-500">
                      Received &rarr; Packing &rarr; Ready &rarr; Delivered
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setIsAdminLoggedIn(false);
                      setAdminPassword('');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-zinc-300 text-black hover:bg-zinc-100 text-xs font-semibold cursor-pointer"
                  >
                    Log out
                  </button>
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white p-4 rounded-xl border border-zinc-200">
                    <span className="text-xs font-medium text-zinc-500">Total Orders</span>
                    <div className="text-2xl font-black text-black mt-1">{orders.length}</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-zinc-200">
                    <span className="text-xs font-medium text-zinc-500">Total Volume</span>
                    <div className="text-2xl font-black text-black mt-1">
                      {formatNaira(orders.reduce((acc, o) => acc + o.total, 0))}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-zinc-200">
                    <span className="text-xs font-medium text-zinc-500">In Progress</span>
                    <div className="text-2xl font-black text-black mt-1">
                      {orders.filter((o) => o.status !== 'Delivered').length}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-zinc-200">
                    <span className="text-xs font-medium text-zinc-500">Delivered</span>
                    <div className="text-2xl font-black text-black mt-1">
                      {orders.filter((o) => o.status === 'Delivered').length}
                    </div>
                  </div>
                </div>

                {/* Orders List */}
                <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                  <div className="p-4 border-b border-zinc-200 bg-zinc-50 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-zinc-500" />
                        <h3 className="font-bold text-sm text-black">
                          Pipeline ({filteredOrders.length})
                        </h3>
                      </div>
                      <span className="text-xs text-zinc-500">
                        Click a timeline step to update status
                      </span>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
                      {(['All', 'Received', 'Packing', 'Ready for Pickup', 'Delivered'] as const).map(
                        (st) => {
                          const isSelected = adminStatusFilter === st;
                          const count = countByStatus[st];
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setAdminStatusFilter(st)}
                              className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                                isSelected
                                  ? 'bg-black text-white'
                                  : 'bg-white border border-zinc-200 text-zinc-700 hover:border-black'
                              }`}
                            >
                              <span>{st === 'Ready for Pickup' ? 'Ready' : st}</span>
                              <span
                                className={`px-1.5 rounded text-[10px] ${
                                  isSelected
                                    ? 'bg-white/20 text-white'
                                    : 'bg-zinc-100 text-zinc-700'
                                }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="p-8 text-center text-zinc-400 text-sm">
                      No orders in &ldquo;{adminStatusFilter}&rdquo;.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200">
                      {filteredOrders.map((order) => (
                        <div key={order.id} className="p-5 hover:bg-zinc-50/60 transition space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-extrabold text-base text-black tracking-tight">
                                  Order #{order.orderNumber}
                                </span>
                                <OrderStatusPill
                                  status={order.status}
                                  orderType={order.location?.type || 'delivery'}
                                />
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                                  {order.sourceType === 'photo' ? 'Photo' : 'Text'}
                                </span>
                                <span className="text-xs text-zinc-400">· {order.createdAt}</span>
                              </div>

                              <div className="text-xs text-zinc-600 mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-black">{order.customerName}</span>
                                {order.customerPhone && (
                                  <span className="text-zinc-500">· {order.customerPhone}</span>
                                )}
                              </div>

                              <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-700">
                                <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                                <span className="font-medium">
                                  {order.location?.type === 'pickup'
                                    ? `Pickup: ${order.location.branchName}`
                                    : `Delivery: ${order.location?.address} (${order.location?.area})`}
                                </span>
                                {order.location?.landmark && (
                                  <span className="text-zinc-500 text-[11px]">
                                    · {order.location.landmark}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 self-start sm:self-auto">
                              <div className="text-right">
                                <span className="text-[10px] text-zinc-400 block uppercase font-bold">
                                  Total
                                </span>
                                <span className="text-lg font-black text-black">
                                  {formatNaira(order.total)}
                                </span>
                              </div>

                              <select
                                value={order.status}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                                className="text-xs border border-zinc-300 font-semibold rounded-lg px-2.5 py-2 bg-white text-black focus:outline-none focus:ring-2 focus:ring-black"
                              >
                                <option value="Received">Received</option>
                                <option value="Packing">Packing</option>
                                <option value="Ready for Pickup">Ready for Pickup</option>
                                <option value="Delivered">Delivered</option>
                              </select>
                            </div>
                          </div>

                          <OrderTimeline
                            status={order.status}
                            orderType={order.location?.type || 'delivery'}
                            onStatusChange={(newStatus) => updateOrderStatus(order.id, newStatus)}
                          />

                          <div className="bg-zinc-50 rounded-lg p-3 text-xs space-y-1.5 border border-zinc-200">
                            <div className="flex items-center justify-between font-semibold text-zinc-600 text-[11px]">
                              <span>Items ({order.items.reduce((a, b) => a + b.quantity, 0)}):</span>
                              <span className="text-zinc-500">
                                Subtotal: {formatNaira(order.subtotal)} · Delivery:{' '}
                                {order.deliveryFee > 0 ? formatNaira(order.deliveryFee) : 'FREE'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                              {order.items.map((it, idx) => (
                                <div key={idx} className="flex justify-between text-zinc-700">
                                  <span>
                                    {it.quantity}x {it.name}
                                  </span>
                                  <span className="font-semibold text-black">{formatNaira(it.total)}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {order.transcription && (
                            <div className="text-[11px] text-zinc-500 italic">
                              Transcription: &ldquo;{order.transcription}&rdquo;
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* CONFIRMED ORDER SUCCESS MODAL */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-zinc-200 animate-in fade-in zoom-in-95 duration-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-black text-white mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-black">
                Order #{confirmedOrder.orderNumber} Confirmed
              </h3>
              <p className="text-xs text-zinc-500">
                The dispatch team has received your list and is coordinating with partner stalls.
              </p>
            </div>

            <div className="bg-zinc-50 rounded-lg p-3 border border-zinc-200">
              <OrderTimeline
                status={confirmedOrder.status}
                orderType={confirmedOrder.location.type}
                onStatusChange={(newStatus) => {
                  updateOrderStatus(confirmedOrder.id, newStatus);
                  setConfirmedOrder((prev) => prev ? { ...prev, status: newStatus } : null);
                }}
                compact={true}
              />
            </div>

            {/* Receipt */}
            <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200 text-xs space-y-2 font-mono text-zinc-800">
              <div className="flex justify-between border-b border-zinc-200 pb-2">
                <span className="font-bold">Customer:</span>
                <span>{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{confirmedOrder.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Payment:</span>
                <span className="font-sans font-semibold text-black">
                  {getPaymentMethodLabel(confirmedOrder.paymentMethod)}
                </span>
              </div>

              {confirmedOrder.paymentMethod === 'bank_transfer' && (
                <div className="p-2.5 rounded-lg bg-white border border-zinc-300 font-sans text-xs text-black space-y-1.5">
                  <div className="font-bold border-b border-zinc-200 pb-1">
                    Bank Transfer Details
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold">OPay: 8155379789</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText('8155379789')}
                      className="text-[11px] text-black underline font-semibold cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold">GTB: 0561627855</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText('0561627855')}
                      className="text-[11px] text-black underline font-semibold cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="text-[10px] text-zinc-600">QuickCart Nig Ltd</div>
                  <div className="text-[10px] text-zinc-900 font-semibold pt-0.5">
                    Ref: ORD-{confirmedOrder.orderNumber}
                  </div>
                </div>
              )}

              {confirmedOrder.deliveryInstructions && (
                <div className="p-2 rounded bg-white border border-zinc-200 font-sans text-[11px] text-zinc-800">
                  <strong>Note:</strong> {confirmedOrder.deliveryInstructions}
                </div>
              )}

              <div className="border-t border-zinc-200 pt-2 pb-2 border-b border-dashed space-y-1">
                <div className="font-bold text-black font-sans">
                  {confirmedOrder.location.type === 'pickup' ? 'HUB PICKUP' : 'HOME DELIVERY'}
                </div>
                {confirmedOrder.location.type === 'pickup' ? (
                  <>
                    <div>Branch: {confirmedOrder.location.branchName}</div>
                    <div className="text-[11px] text-zinc-500">{confirmedOrder.location.address}</div>
                  </>
                ) : (
                  <>
                    <div>Zone: {confirmedOrder.location.area}</div>
                    <div>Address: {confirmedOrder.location.address}</div>
                    {confirmedOrder.location.landmark && (
                      <div className="text-[11px] text-zinc-500">Landmark: {confirmedOrder.location.landmark}</div>
                    )}
                    {confirmedOrder.location.latitude && confirmedOrder.location.longitude && (
                      <div className="text-[11px] text-zinc-600">
                        GPS: {confirmedOrder.location.latitude.toFixed(4)}, {confirmedOrder.location.longitude.toFixed(4)}
                      </div>
                    )}
                  </>
                )}
                <div className="text-zinc-500">ETA: {confirmedOrder.location.estimatedTime}</div>
              </div>

              <div className="pt-1 space-y-1">
                {confirmedOrder.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {i.quantity}x {i.name}
                    </span>
                    <span>{formatNaira(i.total)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-200 pt-2 space-y-1">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal:</span>
                  <span>{formatNaira(confirmedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Delivery:</span>
                  <span>{confirmedOrder.deliveryFee > 0 ? formatNaira(confirmedOrder.deliveryFee) : 'FREE'}</span>
                </div>
                <div className="flex justify-between text-zinc-900">
                  <span>Packaging:</span>
                  <span className="font-bold">FREE</span>
                </div>
              </div>

              <div className="border-t-2 border-black pt-2 flex justify-between font-bold text-sm text-black">
                <span>TOTAL:</span>
                <span>{formatNaira(confirmedOrder.total)}</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2 pt-1">
              <a
                href={`https://wa.me/2348083918979?text=${generateWhatsAppMessage(confirmedOrder)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-lg bg-black hover:bg-zinc-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Send Receipt on WhatsApp (+2348083918979)</span>
              </a>

              <button
                type="button"
                onClick={() => setShowOrderTimetable(!showOrderTimetable)}
                className="w-full py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-black font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>
                  {showOrderTimetable ? 'Hide Food Timetable' : '7-Day Food Timetable'}
                </span>
              </button>

              {showOrderTimetable && (
                <div className="pt-2">
                  <FoodTimetableSection
                    items={confirmedOrder.items}
                    customerName={confirmedOrder.customerName}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOrderTrackerOpen(true)}
                  className="flex-1 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-black font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Track Status</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setIsMyOrdersOpen(true);
                  }}
                  className="flex-1 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-black font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>My Orders</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="px-3 py-2 rounded-lg border border-zinc-300 hover:bg-zinc-100 text-black font-semibold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Notification Toasts */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {activeToasts.map((notif) => (
          <NotificationToast
            key={notif.id}
            notification={notif}
            onDismiss={(id) => setActiveToasts((prev) => prev.filter((t) => t.id !== id))}
            onViewOrder={(orderNum) => {
              const ord = orders.find((o) => o.orderNumber === orderNum);
              if (ord) setConfirmedOrder(ord);
              setActiveToasts((prev) => prev.filter((t) => t.id !== notif.id));
            }}
          />
        ))}
      </div>

      {/* Mobile Floating Cart Summary */}
      {cartItemCount > 0 && activeTab !== 'shop' && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
          <button
            onClick={() => setActiveTab('shop')}
            className="w-full bg-black hover:bg-zinc-800 text-white p-3.5 rounded-xl flex items-center justify-between font-bold text-xs transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span>{cartItemCount} item{cartItemCount > 1 ? 's' : ''} in cart</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>{formatNaira(orderGrandTotal)}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-200 bg-white py-6 text-xs text-zinc-500">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="flex items-center gap-2 text-black font-bold">
              <ShoppingBag className="w-4 h-4" />
              <span>QuickCart</span>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-zinc-600">
              <button onClick={() => setIsMyOrdersOpen(true)} className="hover:text-black font-semibold text-black cursor-pointer">My Orders</button>
              <span>·</span>
              <button onClick={() => setIsStoreInfoOpen(true)} className="hover:text-black cursor-pointer">Hubs & Accounts</button>
              <span>·</span>
              <button onClick={() => setIsDeliveryZonesOpen(true)} className="hover:text-black cursor-pointer">Delivery Zones</button>
              <span>·</span>
              <button onClick={() => setIsUnitGuideOpen(true)} className="hover:text-black cursor-pointer">Unit Guide</button>
              <span>·</span>
              <button onClick={() => setIsOrderTrackerOpen(true)} className="hover:text-black cursor-pointer">Track Order</button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-400">
            <span>© {new Date().getFullYear()} QuickCart. All prices in Nigerian Naira (₦).</span>
            <span>Moniya Flagship: Opposite Train Station Road, Oyo-Ibadan Expressway</span>
          </div>
        </div>
      </footer>

      {/* Store Info & Official Bank Accounts Modal */}
      <StoreInfoModal
        isOpen={isStoreInfoOpen}
        onClose={() => setIsStoreInfoOpen(false)}
      />

      {/* Nigerian Market Unit Guide Modal */}
      <UnitGuideModal
        isOpen={isUnitGuideOpen}
        onClose={() => setIsUnitGuideOpen(false)}
      />

      {/* Customer Order Tracker Modal */}
      <CustomerOrderTrackerModal
        isOpen={isOrderTrackerOpen}
        onClose={() => setIsOrderTrackerOpen(false)}
        orders={orders}
        onOpenOrderReceipt={(ord) => setConfirmedOrder(ord)}
      />

      {/* Customer My Orders & Frequent Groceries Modal */}
      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        orders={orders}
        initialPhone={customerPhone}
        onSelectOrderReceipt={(ord) => setConfirmedOrder(ord)}
        onAddToCart={handleAddToCartFromModal}
        onReorderEntireOrder={handleReorderEntireOrder}
        onReorderFrequentItems={handleReorderFrequentItems}
        currentCart={cart}
      />

      {/* Ibadan Delivery Zones & Rates Modal */}
      <DeliveryZonesModal
        isOpen={isDeliveryZonesOpen}
        onClose={() => setIsDeliveryZonesOpen(false)}
        onSelectZone={(zoneId) => setSelectedZoneId(zoneId)}
      />

      {/* Interactive Price Trend Comparison Modal */}
      <PriceTrendModal
        item={inspectedTrendItem}
        onClose={() => setInspectedTrendItem(null)}
        onAddToCart={(item) => handleAddToCartFromModal(item, 1)}
      />

      {/* Floating Stock Limit Alert Toast */}
      {stockAlert && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 border border-zinc-800 animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-none">
          <AlertCircle className="w-4 h-4 text-white shrink-0" />
          <span>{stockAlert.message}</span>
        </div>
      )}

      {/* Floating Budget AI Helper Icon */}
      <BudgetAssistant
        currentCart={cart}
        cartItemCount={cartItemCount}
        cartSubtotal={cartSubtotal}
        onApplyPlan={(items, replaceCart) => {
          setCart((prev) => {
            const next = replaceCart ? {} : { ...prev };
            for (const [id, qty] of Object.entries(items)) {
              const catalogItem = CATALOG.find((c) => c.id === id);
              if (!catalogItem || (catalogItem.stockCount ?? 0) <= 0) continue;
              const maxStock = catalogItem.stockCount ?? 999;
              next[id] = Math.min((next[id] || 0) + qty, maxStock);
            }
            return next;
          });
          setActiveTab('shop');
        }}
      />
    </div>
  );
}
