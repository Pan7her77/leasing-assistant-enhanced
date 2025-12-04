import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Home, MapPin, Bed, Bath, Square, Send, X, Menu, Phone, Mail, Clock, CheckCircle, MessageCircle } from 'lucide-react';

// Mock API with property data
const MOCK_PROPERTIES = [
  {
    id: 1,
    name: "Sunset Apartments",
    address: "123 Ocean View Dr, Victoria, BC",
    price: 2200,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 950,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&h=300&fit=crop",
    available: true,
    description: "Modern apartment with ocean views and updated amenities."
  },
  {
    id: 2,
    name: "Downtown Loft",
    address: "456 Government St, Victoria, BC",
    price: 1800,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 750,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop",
    available: true,
    description: "Urban living in the heart of downtown with modern finishes."
  },
  {
    id: 3,
    name: "Garden View Condos",
    address: "789 Fairfield Rd, Victoria, BC",
    price: 2500,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1200,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop",
    available: true,
    description: "Spacious family home with private garden and parking."
  },
  {
    id: 4,
    name: "Harbourside Studios",
    address: "321 Wharf St, Victoria, BC",
    price: 1500,
    bedrooms: 0,
    bathrooms: 1,
    sqft: 600,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop",
    available: true,
    description: "Cozy studio with harbour views and modern amenities."
  },
  {
    id: 5,
    name: "Parkside Residences",
    address: "555 Oak Bay Ave, Victoria, BC",
    price: 2800,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1100,
    image: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?w=400&h=300&fit=crop",
    available: true,
    description: "Luxury living next to Beacon Hill Park with granite counters."
  },
  {
    id: 6,
    name: "University Heights",
    address: "789 Shelbourne St, Victoria, BC",
    price: 1650,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 700,
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&h=300&fit=crop",
    available: true,
    description: "Close to UVic campus. Ideal for students or faculty."
  }
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const propertyAPI = {
  fetchProperties: async (filters = {}) => {
    await delay(800);
    let filtered = [...MOCK_PROPERTIES];
    
    if (filters.maxPrice) {
      filtered = filtered.filter(p => p.price <= parseInt(filters.maxPrice));
    }
    if (filters.minBedrooms) {
      filtered = filtered.filter(p => p.bedrooms >= parseInt(filters.minBedrooms));
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.address.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  },

  submitInquiry: async (data) => {
    await delay(600);
    return {
      success: true,
      message: "Thank you! We'll contact you within 24 hours.",
      inquiryId: `INQ-${Date.now()}`
    };
  }
};

function App() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ maxPrice: '', minBedrooms: '', search: '' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your AI leasing assistant. How can I help you find your perfect home today?" }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    try {
      const data = await propertyAPI.fetchProperties(filters);
      setProperties(data);
    } catch (error) {
      console.error('Error loading properties:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const generateResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('tour') || lowerMessage.includes('viewing')) {
      return "I'd be happy to help schedule a property tour! Which property are you interested in viewing?";
    }
    if (lowerMessage.includes('price') || lowerMessage.includes('rent')) {
      return "Our properties range from $1,500 to $2,800 per month. Would you like to see options in a specific price range?";
    }
    if (lowerMessage.includes('bedroom')) {
      return "We have properties ranging from studios to 3-bedroom units. How many bedrooms are you looking for?";
    }
    if (lowerMessage.includes('pet')) {
      return "Several of our properties are pet-friendly! Garden View Condos is particularly popular with pet owners.";
    }
    
    return "I'd be happy to help! Could you tell me more about what you're looking for?";
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    await delay(1000);
    const response = generateResponse(userMsg);
    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInquiry = async (property) => {
    try {
      const result = await propertyAPI.submitInquiry({
        propertyId: property.id,
        propertyName: property.name
      });
      alert(`✓ ${result.message}\n\nProperty: ${property.name}`);
      setChatOpen(true);
      setMessages(prev => [...prev,
        { role: 'user', content: `I'm interested in ${property.name}` },
        { role: 'assistant', content: `Great choice! ${property.name} is a wonderful property. Would you like to schedule a tour?` }
      ]);
    } catch (err) {
      alert('Sorry, there was an error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded z-50">
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Home className="h-8 w-8 text-blue-600" />
              <h1 className="ml-2 text-xl font-bold text-gray-900">AI Leasing Assistant</h1>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <a href="#properties" className="text-gray-700 hover:text-blue-600 transition-colors">Properties</a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">About</a>
              <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">Contact</a>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <a href="#properties" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Properties</a>
              <a href="#about" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">About</a>
              <a href="#contact" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Contact</a>
            </div>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero */}
        <section className="mb-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Find Your Perfect Home
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse available properties and chat with our AI assistant for instant support
          </p>
        </section>

        {/* Filters */}
        <section className="mb-8 bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Properties</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="max-price" className="block text-sm font-medium text-gray-700 mb-2">
                Max Price
              </label>
              <input
                id="max-price"
                type="number"
                placeholder="e.g., 2000"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="min-bedrooms" className="block text-sm font-medium text-gray-700 mb-2">
                Min Bedrooms
              </label>
              <select
                id="min-bedrooms"
                value={filters.minBedrooms}
                onChange={(e) => handleFilterChange('minBedrooms', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Any</option>
                <option value="0">Studio</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
              </select>
            </div>

            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                id="search"
                type="text"
                placeholder="Location or keywords..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={loadProperties}
                className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
              >
                <Search className="h-5 w-5 mr-2" />
                Search
              </button>
            </div>
          </div>
        </section>

        {/* Properties */}
        <section id="properties">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Available Properties</h3>
            <span className="text-sm text-gray-600">
              {loading ? 'Loading...' : `${properties.length} properties found`}
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <article key={property.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img
                      src={property.image}
                      alt={property.name}
                      className="w-full h-48 object-cover"
                      loading="lazy"
                    />
                    <span className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
                      Available
                    </span>
                  </div>
                  
                  <div className="p-4">
                    <h4 className="text-xl font-semibold text-gray-900 mb-2">{property.name}</h4>
                    <p className="text-gray-600 text-sm mb-4 flex items-start">
                      <MapPin className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                      <span>{property.address}</span>
                    </p>
                    
                    <div className="grid grid-cols-3 gap-2 mb-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Bed className="h-4 w-4 mr-1" />
                        <span>{property.bedrooms === 0 ? 'Studio' : `${property.bedrooms} BD`}</span>
                      </div>
                      <div className="flex items-center">
                        <Bath className="h-4 w-4 mr-1" />
                        <span>{property.bathrooms} BA</span>
                      </div>
                      <div className="flex items-center">
                        <Square className="h-4 w-4 mr-1" />
                        <span>{property.sqft} sqft</span>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mb-4">{property.description}</p>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-blue-600">
                        ${property.price}/mo
                      </span>
                      <button
                        onClick={() => handleInquiry(property)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Inquire
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* About Section */}
        <section id="about" className="mt-16 bg-white rounded-lg shadow-md p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">About Us</h3>
          <p className="text-gray-700 mb-4">
            Welcome to AI Leasing Assistant, your trusted partner in finding the perfect rental home in Victoria, BC.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Properties Listed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">1000+</div>
              <div className="text-gray-600">Happy Tenants</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">24/7</div>
              <div className="text-gray-600">AI Support</div>
            </div>
          </div>
        </section>
      </main>

      {/* Chat Widget */}
      <aside className={`fixed bottom-4 right-4 z-50 ${chatOpen ? 'w-full sm:w-96' : 'w-auto'} max-w-full`}>
        {chatOpen ? (
          <div className="bg-white rounded-lg shadow-2xl flex flex-col" style={{ height: '32rem' }}>
            <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center">
                <MessageCircle className="h-5 w-5 mr-2" />
                <h3 className="font-semibold">AI Assistant</h3>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-blue-700 rounded">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white shadow px-4 py-2 rounded-lg">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t bg-white rounded-b-lg">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600"
                  disabled={isTyping}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setChatOpen(true)}
            className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 hover:scale-110 transition-all"
          >
            <MessageCircle className="h-6 w-6" />
          </button>
        )}
      </aside>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
              <div className="space-y-3 text-gray-400">
                <p className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  <a href="tel:+12505551234">(250) 555-1234</a>
                </p>
                <p className="flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  <a href="mailto:info@aileasing.com">info@aileasing.com</a>
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-lg mb-4">Office Hours</h4>
              <div className="space-y-2 text-gray-400">
                <p className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Mon-Fri: 9am - 6pm
                </p>
                <p className="ml-6">Sat: 10am - 4pm</p>
                <p className="ml-6">Sun: Closed</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#properties" className="hover:text-white">Browse Properties</a></li>
                <li><a href="#about" className="hover:text-white">About Us</a></li>
                <li><a href="#contact" className="hover:text-white">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-lg mb-4">AI Assistant</h4>
              <p className="text-gray-400 flex items-start">
                <CheckCircle className="h-4 w-4 mr-2 mt-0.5 text-green-500" />
                Available 24/7 for instant support
              </p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            <p>&copy; 2024 AI Leasing Assistant. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
