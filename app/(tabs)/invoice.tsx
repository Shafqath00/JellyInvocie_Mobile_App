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
import LogoUploadCard from '../components/imguploader';
import { Animated, Easing } from "react-native";
import { invoiceCreate, GetInvoiceData, SetInvoiceData, estimatesDetail } from '../../service/api';
import { useLocalSearchParams } from 'expo-router';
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

export default function InvoiceScreen() {
    const router = useRouter();
    const { estimateId } = useLocalSearchParams();
    const [invoiceNo, setInvoiceNo] = useState<string>("INV-1");
    const [issueDate, setIssueDate] = useState<Date>(new Date());
    const [dueDate, setDueDate] = useState<Date>(new Date());
    const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
    const [showDueDatePicker, setShowDueDatePicker] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [companyLogo, setCompanyLogo] = useState<any | null>(null);
    const [color, setColor] = useState<string>("");

    // Format dates properly
    const formattedIssueDate = issueDate.toISOString().split("T")[0];
    const formattedDueDate = dueDate.toISOString().split("T")[0];

    // From and Bill To fields
    const [fromTo, setFromTo] = useState<ContactInfo>({ Name: "", Email: "", address: "", Country: "", number: "" });
    const [billTo, setBillTo] = useState<ContactInfo>({ Name: "", Email: "", address: "", Country: "", number: "" });

    // Other fields
    const [secImg, setSecImg] = useState<any | null>(null);
    const [imgname, setImgname] = useState<string>('');
    const [imgsubname, setImgsubname] = useState<string>('');
    const [paymentTerms, setPaymentTerms] = useState<string>('Net 30');
    const [taxName, setTaxName] = useState<string>('');
    const [taxPercentage, setTaxPercentage] = useState<number>(0);
    const [discountType, setDiscountType] = useState<'none' | 'percentage' | 'flat'>('none');
    const [discountValue, setDiscountValue] = useState<number>(0);
    const [notes, setNotes] = useState<string>('');
    const [terms, setTerms] = useState<string>('');
    const [currency, setCurrency] = useState<string>('$');
    const [estimateNo, setEstimateNo] = useState<string>('');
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

    // plan upgrade
    const handleUpgradePress = () => {
        router.push("/pricing/prices");
    };

    // template
    const [templateId, setTemplateId] = useState<string | null>(null);

    useEffect(() => {
        const fetchEstimateDetails = async () => {
            if (!estimateId) return;

            try {
                setLoading(true);
                const res = await estimatesDetail(estimateId as string);

                if (!res?.estimate) {
                    console.warn("Estimate not found for ID:", estimateId);
                    return;
                }

                const e = res.estimate;

                if (e.logo) {
                    setCompanyLogo(e.logo);
                }

                setFromTo({
                    Name: e.fromTo?.Name || "",
                    Email: e.fromTo?.Email || "",
                    address: e.fromTo?.address || "",
                    Country: e.fromTo?.Country || "",
                    number: e.fromTo?.number || "",
                });

                setBillTo({
                    Name: e.billTo?.Name || "",
                    Email: e.billTo?.Email || "",
                    address: e.billTo?.address || "",
                    Country: e.billTo?.Country || "",
                    number: e.billTo?.number || "",
                });

                setEstimateNo(e.estimateNo || "");

                setLineItems(
                    e.lineItems?.length
                        ? e.lineItems.map((item: any, index: number) => ({
                            id: index + 1,
                            description: item.description,
                            qty: item.qty,
                            rate: item.rate,
                            amount: item.qty * item.rate,
                        }))
                        : [{ id: 1, description: "", qty: 1, rate: 0, amount: 0 }]
                );

                if (e.issueDate) setIssueDate(new Date(e.issueDate));
                if (e.dueDate) setDueDate(new Date(e.dueDate));

                setTaxName(e.taxName || "");
                setTaxPercentage(e.taxPercentage || 0);
                setDiscountType(e.discountType || "none");
                setDiscountValue(e.discount || 0);
                setCurrency(e.currency || "USD");
                setNotes(e.notes || "");
                setTerms(e.terms || "");

            } catch (error) {
                Alert.alert("Error", "Failed to load estimate please try again");
                console.error("Error fetching estimate:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEstimateDetails();
    }, [estimateId]);

    useEffect(() => {
        if (estimateId) {
            Alert.alert("Converting Estimate", "Your estimate has been loaded into a new invoice.");
        }
    }, [estimateId]);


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
                    setInvoiceNo(`INV-${response.user?.invoiceNo}`)
                }
            } catch (error) {
                Alert.alert("Error", "Failed to load invoice please try again");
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
        if (!invoiceNo.trim()) {
            Alert.alert('Validation Error', 'Please enter an invoice number');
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

        const hasValidItems = lineItems.some(item => item.description.trim() !== '');
        if (!hasValidItems) {
            Alert.alert('Validation Error', 'Please add at least one item description');
            return false;
        }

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
        const percentage = taxPercentage || 0;
        return (netAmount * percentage) / 100;
    };

    const calculateTotal = (): number => {
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const tax = calculateTax();
        return subtotal - discount + tax;
    };

    // Generate invoice function
    const generateInvoice = async () => {
        if (!validateForm()) return;
        setLoading(true);
        try {
            const invoiceData: any = {
                template: templateId,
                type: "invoice",
                fromTo,
                billTo,
                date: formattedIssueDate,
                dueDate: formattedDueDate,
                tax: taxPercentage,
                paymentTerms,
                discount: discountValue,
                discountType,
                lineItems,
                invoiceNo,
                notes,
                terms,
                color,
                taxName: taxName.toUpperCase(),
                currency,
                imgname,
                imgsubname,
                secImg,

            };
            if (estimateNo && estimateId) {
                invoiceData.estimateNo = estimateNo;
                invoiceData.estimateId = estimateId;
            }
            if (companyLogo) {
                invoiceData.logo = companyLogo;
            }

            const result: any = await invoiceCreate(invoiceData);

            SetInvoiceData(fromTo, companyLogo, taxName, Number(taxPercentage));

            if (!result || !result.invoice) {
                throw new Error('Invalid response from server');
            }

            router.push(`/invoice/${result.invoice.id}`);

        } catch (error: any) {
            let errorMessage = 'Failed to generate invoice. ';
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
    };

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
                <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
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
                                <Text style={styles.title}>New Invoice</Text>
                                <Text style={styles.subtitle}>Create a professional invoice</Text>
                            </View>
                            <View style={styles.invoiceNoContainer}>
                                <Text style={styles.invoiceNoLabel}>NO.</Text>
                                <TextInput
                                    style={styles.invoiceNumberInput}
                                    value={invoiceNo}
                                    onChangeText={setInvoiceNo}
                                    placeholder="INV-001"
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>
                        </View>

                        {estimateNo ? (
                            <View className="mx-5 mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100 flex-row items-center">
                                <Ionicons name="information-circle-outline" size={20} color="#3182CE" />
                                <Text className="ml-2 text-blue-700 font-medium">Converted from Estimate #{estimateNo}</Text>
                            </View>
                        ) : null}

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
                                <LogoUploadCard initialLogo={companyLogo}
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
                                    className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px]  p-3'
                                    placeholder="e.g. Acme Corp"
                                    value={fromTo.Name}
                                    onChangeText={(text) => setFromTo({ ...fromTo, Name: text })}
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <TextInput
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3'
                                        placeholder="email@example.com"
                                        value={fromTo.Email}
                                        onChangeText={(text) => setFromTo({ ...fromTo, Email: text })}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Phone</Text>
                                    <TextInput
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3'
                                        placeholder="+1 (555) 000-0000"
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
                                    className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3 min-h-[80px] '
                                    placeholder="123 Business St, City, Country"
                                    value={fromTo.address}
                                    onChangeText={(text) => setFromTo({ ...fromTo, address: text })}
                                    multiline
                                    placeholderTextColor="#A0AEC0"
                                    style={{ textAlignVertical: 'center' }}
                                />
                            </View>
                        </View>

                        {/* Bill To Section */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="person-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Bill To</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Client Name</Text>
                                <TextInput
                                    className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3'
                                    placeholder="e.g. John Doe"
                                    value={billTo.Name}
                                    onChangeText={(text) => setBillTo({ ...billTo, Name: text })}
                                    placeholderTextColor="#A0AEC0"
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <TextInput
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3'
                                        placeholder="client@example.com"
                                        value={billTo.Email}
                                        onChangeText={(text) => setBillTo({ ...billTo, Email: text })}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Phone</Text>
                                    <TextInput
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3'
                                        placeholder="+1 (555) 000-0000"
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
                                    className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3 min-h-[80px]'
                                    placeholder="456 Client Rd, City, Country"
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
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3 flex-row items-center justify-between'
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <Text style={styles.dateText}>{formatDateForDisplay(issueDate)}</Text>
                                        <Ionicons name="chevron-down" size={16} color="#718096" />
                                    </TouchableOpacity>
                                </View>

                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <Text style={styles.inputLabel}>Due Date</Text>
                                    <TouchableOpacity
                                        className='bg-[#f7fafc] rounded-lg border-[#e2e8f0] border-[1px] p-3 flex-row items-center justify-between'
                                        onPress={() => setShowDueDatePicker(true)}
                                    >
                                        <Text style={styles.dateText}>{formatDateForDisplay(dueDate)}</Text>
                                        <Ionicons name="chevron-down" size={16} color="#718096" />
                                    </TouchableOpacity>
                                </View>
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
                                            multiline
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
                        {/* Signature */}
                        <View className='bg-white p-4 rounded-lg mx-3 mb-4 shadow-lg'>
                            <View style={styles.sectionHeader}>
                                <View style={styles.iconContainer}>
                                    <Ionicons name="create-outline" size={20} color="#4A5568" />
                                </View>
                                <Text style={styles.sectionTitle}>Signature / Seal</Text>
                            </View>

                            <View style={styles.logoContainer}>
                                <LogoUploadCard initialLogo={secImg}
                                    onChange={(data) => {
                                        if (data) {
                                            setSecImg(`data:image/png;base64,${data.base64}`);
                                        } else {
                                            setSecImg(null);
                                        }
                                    }}
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Signatory Name"
                                        value={imgname}
                                        onChangeText={setImgname}
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Designation"
                                        value={imgsubname}
                                        onChangeText={setImgsubname}
                                        placeholderTextColor="#A0AEC0"
                                    />
                                </View>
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
                                onPress={generateInvoice}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark-circle-outline" size={24} color="white" style={{ marginRight: 8 }} />
                                        <Text style={styles.generateButtonText}>Generate Invoice</Text>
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
                                <Text style={styles.loadingText}>Creating your invoice...</Text>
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
        backgroundColor: '#ffffff',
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
        borderRadius: 10,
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
        alignItems: 'center',
        justifyContent: 'space-between',
        // marginBottom: 16,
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
        // paddingHorizontal: 12,
        // paddingVertical: 10,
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