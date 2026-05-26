import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from 'expo-sharing';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import LogoUploadCard from '../components/imguploader';
import { Animated, Easing } from "react-native";
import { downloadInvoice, estimateCreate, GetInvoiceData } from '../../service/api';
import TemplateSelector from '../components/template';
import ColorSelector from '../components/color';
import { useRouter } from 'expo-router';

interface LineItem {
    id: number;
    description: string;
    qty: number;
    rate: number;
    amount: number;
}

interface ContactInfo {
    Name: string;
    Email: string;
    address: string;
    Country: string;
    number: string;
}

export default function Estimates() {
    const router = useRouter();
    const [estimateNo, setEstimateNo] = useState("EST-1");
    const [issueDate, setIssueDate] = useState(new Date());
    const [dueDate, setDueDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showDueDatePicker, setShowDueDatePicker] = useState(false);
    const [loading, setLoading] = useState(false);
    const [companyLogo, setCompanyLogo] = useState<any | null>(null);
    const [templateId, setTemplateId] = useState<string | null>(null);
    const [color, setColor] = useState("#000000");
    const [selectedColor, setSelectedColor] = useState<string | null>(null);

    // Format dates properly
    const formattedIssueDate = issueDate.toISOString().split("T")[0];
    const formattedDueDate = dueDate.toISOString().split("T")[0];

    const handleUpgradePress = () => {
        router.push("/pricing/prices");
    };

    // From and Bill To fields
    const [fromTo, setFromTo] = useState<ContactInfo>({
        Name: "",
        Email: "",
        address: "",
        Country: "",
        number: "",
    });

    const [billTo, setBillTo] = useState<ContactInfo>({
        Name: "",
        Email: "",
        address: "",
        Country: "",
        number: "",
    });

    // Other fields
    const [paymentTerms, setPaymentTerms] = useState('Net 30');
    const [taxName, setTaxName] = useState('');
    const [taxPercentage, setTaxPercentage] = useState(0);
    const [discountType, setDiscountType] = useState<'none' | 'percentage' | 'flat'>('none');
    const [discountValue, setDiscountValue] = useState(0);
    const [notes, setNotes] = useState('');
    const [terms, setTerms] = useState('');
    const [currency, setCurrency] = useState("$");
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const CURRENCY_OPTIONS = [
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'GBP', symbol: '£', name: 'British Pound' },
        { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
        { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
        { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
        { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
        { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
        { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
        { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    ];

    useEffect(() => {
        const fetchInvoiceDetails = async () => {
            try {
                const response = await GetInvoiceData();
                const invoice = response.user.profile;
                if (invoice) {
                    setFromTo(invoice?.from)
                    setCompanyLogo(invoice?.logo)
                    setTaxName(invoice?.taxName)
                    setTaxPercentage(invoice?.taxRate)
                    setEstimateNo(`EST-${response.user?.estimateNo}`)
                }
                console.log("✅ Invoice data loaded:", response.user.profile.from);
            } catch (error) {
                console.error("Error fetching estimate:", error);
            }
        };
        fetchInvoiceDetails();
    }, []);

    useEffect(() => {
        if (loading) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                easing: Easing.ease,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                easing: Easing.ease,
                useNativeDriver: true,
            }).start();
        }
    }, [loading]);

    // Line Items
    const [lineItems, setLineItems] = useState<LineItem[]>([
        { id: 1, description: '', qty: 1, rate: 0, amount: 0 }
    ]);

    // Validation function
    const validateForm = (): boolean => {
        if (!estimateNo.trim()) {
            Alert.alert('Validation Error', 'Please enter an estimate number');
            return false;
        }

        if (!fromTo.Name.trim()) {
            Alert.alert('Validation Error', 'Please enter your company name');
            return false;
        }

        if (!billTo.Name.trim()) {
            Alert.alert('Validation Error', 'Please enter client name');
            return false;
        }

        // Check if at least one line item has description
        const hasValidItems = lineItems.some(item => item.description.trim() !== '');
        if (!hasValidItems) {
            Alert.alert('Validation Error', 'Please add at least one item description');
            return false;
        }

        // Validate email formats
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (fromTo.Email && !emailRegex.test(fromTo.Email)) {
            Alert.alert('Validation Error', 'Please enter a valid email for "From" contact');
            return false;
        }
        if (billTo.Email && !emailRegex.test(billTo.Email)) {
            Alert.alert('Validation Error', 'Please enter a valid email for "Bill To" contact');
            return false;
        }

        return true;
    };

    // Line item functions
    const addLineItem = () => {
        const newItem: LineItem = {
            id: 1 + lineItems.length,
            description: '',
            qty: 1,
            rate: 0,
            amount: 0
        };
        setLineItems([...lineItems, newItem]);
    };

    const updateLineItem = (id: number, field: keyof LineItem, value: any) => {
        const updatedItems = lineItems.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                if (field === 'qty' || field === 'rate') {
                    updatedItem.amount = updatedItem.qty * updatedItem.rate;
                }
                return updatedItem;
            }
            return item;
        });
        setLineItems(updatedItems);
    };

    const removeLineItem = (id: number) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter(item => item.id !== id));
        }
    };

    // Calculation functions
    const calculateSubtotal = (): number => {
        return lineItems.reduce((sum, item) => sum + item.amount, 0);
    };

    const calculateDiscount = (): number => {
        const subtotal = calculateSubtotal();
        let discount = 0;

        if (discountType === 'percentage') {
            discount = (subtotal * (discountValue || 0)) / 100;
        } else if (discountType === 'flat') {
            discount = (discountValue || 0);
        }

        return discount;
    };

    const calculateTax = (): number => {
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const netAmount = Math.max(subtotal - discount, 0);
        const percentage = (taxPercentage || 0);
        return (netAmount * percentage) / 100;
    };

    const calculateTotal = (): number => {
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const tax = calculateTax();
        return subtotal - discount + tax;
    };

    // Generate estimate function
    const generateEstimate = async () => {
        if (!validateForm()) return;
        setLoading(true);

        try {
            const estimateData: any = {
                type: "estimate",
                fromTo,
                billTo,
                date: formattedIssueDate,
                dueDate: formattedDueDate,
                tax: taxPercentage,
                paymentTerms,
                discount: discountValue,
                discountType,
                lineItems,
                estimateNo,
                notes,
                terms,
                template: templateId,
                color,
                taxName: taxName.toUpperCase(),
                currency,
            };

            if (companyLogo) {
                estimateData.logo = companyLogo;
            }

            console.log('🚀 Generating estimate with data:', {
                estimateNo: estimateData.estimateNo,
                fromTo: estimateData.fromTo.Name,
                billTo: estimateData.billTo.Name,
                total: calculateTotal()
            });

            const result: any = await estimateCreate(estimateData);

            if (!result || !result.estimate) {
                throw new Error('Invalid response from server');
            }

            console.log('✅ Estimate created successfully');

            router.push(`/estimates/${result.estimate.id}`);

        } catch (error: any) {
            console.error('❌ estimate generation error:', error);

            let errorMessage = 'Failed to generate estimate. ';

            if (error.message) {
                errorMessage += error.message;
            } else if (error.response?.data?.message) {
                errorMessage += error.response.data.message;
            } else {
                errorMessage += 'Please try again.';
            }

            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    }

    // Format date for display
    const formatDateForDisplay = (date: Date): string => {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View>
                                <Text style={styles.title}>New Estimate</Text>
                                <Text style={styles.subtitle}>Create a professional estimate</Text>
                            </View>
                            <View style={styles.invoiceNoContainer}>
                                <Text style={styles.invoiceNoLabel}>NO.</Text>
                                <TextInput
                                    style={styles.invoiceNumberInput}
                                    placeholder="EST-001"
                                    value={estimateNo}
                                    onChangeText={setEstimateNo}
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>
                        </View>

                        {/* Logo Upload */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="image-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Branding</Text>
                            </View>
                            <Text style={styles.helperText}>Add your company logo to look professional</Text>
                            <View style={styles.logoContainer}>
                                <LogoUploadCard
                                    initialLogo={companyLogo}
                                    onChange={(data) => {
                                        if (data) {
                                            setCompanyLogo(`data:image/png;base64,${data.base64}`);
                                        } else {
                                            setCompanyLogo(null);
                                        }
                                    }}
                                />
                            </View>
                        </View>
                        {/* From Section */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="business-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>From</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Business Name</Text>
                                <TextInput
                                    style={[styles.input]}
                                    placeholder="Company/Your Name *"
                                    value={fromTo.Name}
                                    onChangeText={(text) => setFromTo({ ...fromTo, Name: text })}
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Email"
                                        value={fromTo.Email}
                                        onChangeText={(text) => setFromTo({ ...fromTo, Email: text })}
                                        keyboardType="email-address"
                                        placeholderTextColor="#A0AEC0"
                                        autoCapitalize="none"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Phone</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Phone"
                                        value={fromTo.number}
                                        onChangeText={(text) => setFromTo({ ...fromTo, number: text })}
                                        keyboardType="phone-pad"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Address</Text>
                                <TextInput
                                    style={[styles.input, styles.textAreaInput]}
                                    placeholder="Address"
                                    value={fromTo.address}
                                    onChangeText={(text) => setFromTo({ ...fromTo, address: text })}
                                    multiline
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>
                        </View>
                        {/* Bill To Section */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="people-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Bill To</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Client Name</Text>
                                <TextInput
                                    style={[styles.input]}
                                    placeholder="Client Name *"
                                    value={billTo.Name}
                                    onChangeText={(text) => setBillTo({ ...billTo, Name: text })}
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Email"
                                        value={billTo.Email}
                                        onChangeText={(text) => setBillTo({ ...billTo, Email: text })}
                                        keyboardType="email-address"
                                        placeholderTextColor="#A0AEC0"
                                        autoCapitalize="none"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Phone</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Phone"
                                        value={billTo.number}
                                        onChangeText={(text) => setBillTo({ ...billTo, number: text })}
                                        keyboardType="phone-pad"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Address</Text>
                                <TextInput
                                    style={[styles.input, styles.textAreaInput]}
                                    placeholder="Address"
                                    value={billTo.address}
                                    onChangeText={(text) => setBillTo({ ...billTo, address: text })}
                                    multiline
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>
                        </View>
                        {/* Dates */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="calendar-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Dates</Text>
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Issue Date</Text>
                                    <TouchableOpacity
                                        style={styles.dateButton}
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <Text style={styles.dateText}>{formatDateForDisplay(issueDate)}</Text>
                                        <Ionicons name="chevron-down" size={16} color="#718096" />
                                    </TouchableOpacity>
                                </View>

                                {/* <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Due Date</Text>
                                    <TouchableOpacity
                                        style={styles.dateButton}
                                        onPress={() => setShowDueDatePicker(true)}
                                    >
                                        <Text style={styles.dateText}>{formatDateForDisplay(dueDate)}</Text>
                                        <Ionicons name="chevron-down" size={16} color="#718096" />
                                    </TouchableOpacity>
                                </View> */}
                            </View>
                        </View>
                        {/* Currency */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="cash-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Currency</Text>
                            </View>
                            <View style={styles.pickerWrapper}>
                                <Picker
                                    selectedValue={currency}
                                    onValueChange={(value) => setCurrency(value)}
                                    style={styles.picker}
                                >
                                    {CURRENCY_OPTIONS.map((curr) => (
                                        <Picker.Item
                                            key={curr.code}
                                            label={`${curr.symbol} ${curr.code} - ${curr.name}`}
                                            value={curr.symbol}
                                        />
                                    ))}
                                </Picker>
                            </View>
                        </View>
                        {/* Line Items */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="list-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Items</Text>
                            </View>

                            {lineItems.map((item, index) => (
                                <View key={item.id} className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3 mb-4'>
                                    <View style={styles.itemHeader}>
                                        <Text style={styles.itemIndex}>#{index + 1}</Text>
                                        {lineItems.length > 1 && (
                                            <TouchableOpacity onPress={() => removeLineItem(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                                <Ionicons name="trash-outline" size={18} color="#E53E3E" />
                                            </TouchableOpacity>
                                        )}
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <TextInput
                                            style={styles.itemDescriptionInput}
                                            placeholder="Item description"
                                            value={item.description}
                                            onChangeText={(text) => updateLineItem(item.id, 'description', text)}
                                            placeholderTextColor="#A0AEC0"
                                        />
                                    </View>

                                    <View style={styles.row}>
                                        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                            <Text style={styles.inputLabelSmall}>Qty</Text>
                                            <TextInput
                                                style={styles.itemInput}
                                                placeholder="0"
                                                value={String(item.qty)}
                                                onChangeText={(text) => updateLineItem(item.id, 'qty', parseInt(text) || 0)}
                                                keyboardType="numeric"
                                                placeholderTextColor="#A0AEC0"
                                            />
                                        </View>
                                        <View style={[styles.inputGroup, { flex: 1.5, marginRight: 8 }]}>
                                            <Text style={styles.inputLabelSmall}>Rate</Text>
                                            <TextInput
                                                style={styles.itemInput}
                                                placeholder="0.00"
                                                value={String(item.rate)}
                                                onChangeText={(text) => updateLineItem(item.id, 'rate', parseFloat(text) || 0)}
                                                keyboardType="numeric"
                                                placeholderTextColor="#A0AEC0"
                                            />
                                        </View>
                                        <View style={[styles.inputGroup, { flex: 1.5 }]}>
                                            <Text style={styles.inputLabelSmall}>Amount</Text>
                                            <View style={styles.amountDisplay}>
                                                <Text style={styles.amountText}>{currency}{item.amount.toFixed(2)}</Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            ))}

                            <TouchableOpacity style={styles.addItemButton} onPress={addLineItem}>
                                <Ionicons name="add" size={20} color="#4299E1" />
                                <Text style={styles.addItemText}>Add Another Item</Text>
                            </TouchableOpacity>

                            {/* Totals */}
                            <View style={styles.totalsContainer}>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>Subtotal</Text>
                                    <Text style={styles.totalValue}>{currency}{calculateSubtotal().toFixed(2)}</Text>
                                </View>

                                {discountType !== 'none' && discountValue > 0 && (
                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>Discount</Text>
                                        <Text style={styles.discountValueText}>-{currency}{calculateDiscount().toFixed(2)}</Text>
                                    </View>
                                )}

                                {taxPercentage > 0 && (
                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>{taxName || 'Tax'} ({taxPercentage}%)</Text>
                                        <Text style={styles.totalValue}>{currency}{calculateTax().toFixed(2)}</Text>
                                    </View>
                                )}

                                <View style={styles.divider} />

                                <View style={styles.grandTotalRow}>
                                    <Text style={styles.grandTotalLabel}>Total</Text>
                                    <Text style={styles.grandTotalValue}>{currency}{calculateTotal().toFixed(2)}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Tax & Discount Settings */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="settings-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Tax & Discount</Text>
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Tax Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="e.g. VAT"
                                        value={taxName}
                                        onChangeText={setTaxName}
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Tax %</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="0"
                                        value={String(taxPercentage)}
                                        onChangeText={(value) => setTaxPercentage(Number(value))}
                                        keyboardType="numeric"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Discount Type</Text>
                                <View style={styles.pickerWrapper}>
                                    <Picker
                                        selectedValue={discountType}
                                        onValueChange={(value) => setDiscountType(value)}
                                        style={styles.picker}
                                    >
                                        <Picker.Item label="None" value="none" />
                                        <Picker.Item label="Percentage (%)" value="percentage" />
                                        <Picker.Item label="Fixed Amount" value="flat" />
                                    </Picker>
                                </View>
                            </View>

                            {discountType !== 'none' && (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Discount Value</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="0"
                                        value={String(discountValue)}
                                        onChangeText={(value) => setDiscountValue(Number(value))}
                                        keyboardType="numeric"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                            )}
                        </View>
                        {/* Notes */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="document-text-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Additional Info</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Notes</Text>
                                <TextInput
                                    style={[styles.input, styles.textAreaInput]}
                                    placeholder="Thank you for your business..."
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Terms & Conditions</Text>
                                <TextInput
                                    style={[styles.input, styles.textAreaInput]}
                                    placeholder="Payment is due within 30 days..."
                                    value={terms}
                                    onChangeText={setTerms}
                                    multiline
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>
                        </View>
                        {/* Template & Color */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="color-palette-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Design</Text>
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Accent Color</Text>
                                {templateId === "template-1" && (
                                    <Text style={styles.warningText}>*This template does not support custom colors</Text>
                                )}
                                <ColorSelector onColorSelect={(color) => setColor(color)} />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Templates  <Text className='text-xs text-gray-500'>(hold to preview invoice template)</Text></Text>
                                <TemplateSelector onSelect={setTemplateId} onUpgradePress={handleUpgradePress} />
                            </View>
                        </View>
                        {/* Generate Button */}
                        <View style={styles.footer}>
                            <TouchableOpacity
                                style={[styles.generateButton, loading && styles.generateButtonDisabled]}
                                onPress={generateEstimate}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark-circle-outline" size={24} color="white" style={{ marginRight: 8 }} />
                                        <Text style={styles.generateButtonText}>Generate Estimate</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Date Pickers */}
                        {showDatePicker && (
                            <DateTimePicker
                                value={issueDate}
                                mode="date"
                                display="default"
                                onChange={(event, selectedDate) => {
                                    setShowDatePicker(false);
                                    if (selectedDate) setIssueDate(selectedDate);
                                }}
                            />
                        )}
                        {showDueDatePicker && (
                            <DateTimePicker
                                value={dueDate}
                                mode="date"
                                display="default"
                                onChange={(event, selectedDate) => {
                                    setShowDueDatePicker(false);
                                    if (selectedDate) setDueDate(selectedDate);
                                }}
                            />
                        )}
                    </ScrollView>

                    {loading && (
                        <Animated.View style={[styles.loadingOverlay, { opacity: fadeAnim }]}>
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="#4299E1" />
                                <Text style={styles.loadingText}>Creating your estimate...</Text>
                            </View>
                        </Animated.View>
                    )}
                </KeyboardAvoidingView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 50,
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1A202C',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: '#718096',
        marginTop: 4,
    },
    invoiceNoContainer: {
        alignItems: 'flex-end',
    },
    invoiceNoLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#A0AEC0',
        marginBottom: 4,
    },
    invoiceNumberInput: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        paddingVertical: 4,
        minWidth: 80,
        textAlign: 'right',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginHorizontal: 10,
        marginBottom: 20,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F7FAFC',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: '#EBF8FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    helperText: {
        fontSize: 14,
        color: '#718096',
        marginBottom: 16,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#4A5568',
        marginBottom: 8,
    },
    inputLabelSmall: {
        fontSize: 12,
        fontWeight: '600',
        color: '#718096',
        marginBottom: 6,
    },
    input: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 15,
        color: '#2D3748',
    },
    textAreaInput: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    dateButton: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dateText: {
        fontSize: 15,
        color: '#2D3748',
    },
    pickerWrapper: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
        width: '100%',
        color: '#2D3748',
    },
    itemCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#EDF2F7',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    itemIndex: {
        fontSize: 14,
        fontWeight: '700',
        color: '#718096',
    },
    itemDescriptionInput: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#2D3748',
    },
    itemInput: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        fontSize: 14,
        color: '#2D3748',
        textAlign: 'center',
    },
    amountDisplay: {
        backgroundColor: '#EBF8FF',
        borderRadius: 8,
        paddingVertical: 9,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#BEE3F8',
    },
    amountText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#2B6CB0',
    },
    addItemButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#4299E1',
        borderRadius: 10,
        borderStyle: 'dashed',
        backgroundColor: '#EBF8FF',
        marginBottom: 24,
    },
    addItemText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#4299E1',
        marginLeft: 8,
    },
    totalsContainer: {
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        paddingTop: 20,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    totalLabel: {
        fontSize: 15,
        color: '#718096',
    },
    totalValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#2D3748',
    },
    discountValueText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#E53E3E',
    },
    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 12,
    },
    grandTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    grandTotalLabel: {
        fontSize: 18,
        fontWeight: '800',
        color: '#2D3748',
    },
    grandTotalValue: {
        fontSize: 24,
        fontWeight: '800',
        color: '#4299E1',
    },
    warningText: {
        fontSize: 12,
        color: '#E53E3E',
        marginBottom: 8,
    },
    footer: {
        padding: 20,
    },
    generateButton: {
        backgroundColor: '#3182CE',
        borderRadius: 14,
        paddingVertical: 18,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#3182CE',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    generateButtonDisabled: {
        backgroundColor: '#A0AEC0',
        shadowOpacity: 0,
    },
    generateButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    loadingContainer: {
        padding: 24,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
        color: '#4A5568',
    },
});