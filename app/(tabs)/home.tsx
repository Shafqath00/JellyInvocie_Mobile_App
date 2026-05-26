import React, { useEffect, useState, useCallback } from "react";
import { Text, View, TouchableOpacity, TextInput, FlatList, ActivityIndicator, RefreshControl, Image, StatusBar, Alert, ScrollView } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Cards from "../components/cards";
import { invoiceList, estimateList } from "../../service/api";
import { Invoice } from "../../typescript/invoice";
import { Link } from "expo-router";
import { Images } from "../../assets/img";
import { useInvoiceStore } from "../../hooks/store";

export default function HomeScreen() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [estimates, setEstimates] = useState<Invoice[]>([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Sort and Filter State
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'unpaid' | 'overdue'>('all');

    // Separate pagination state for invoices and estimates
    const [nextCursorInvoices, setNextCursorInvoices] = useState<string | null>(null);
    const [hasMoreInvoices, setHasMoreInvoices] = useState(false);
    const [loadingMoreInvoices, setLoadingMoreInvoices] = useState(false);

    const [nextCursorEstimates, setNextCursorEstimates] = useState<string | null>(null);
    const [hasMoreEstimates, setHasMoreEstimates] = useState(false);
    const [loadingMoreEstimates, setLoadingMoreEstimates] = useState(false);

    const [stats, setStats] = useState({
        paid: 0,
        unpaid: 0,
        total: 0,
    });

    const [activeTab, setActiveTab] = useState<"Invoices" | "Estimates">("Invoices");

    useEffect(() => {
        const ids = invoices.map(i => i.id);
        const duplicates = ids.filter((id, idx) => ids.indexOf(id) !== idx);
        if (duplicates.length) console.warn("⚠️ Duplicate invoice IDs:", duplicates);
    }, [invoices]);

    // Helper to merge arrays while avoiding duplicates by `id`.
    const mergeWithoutDuplicates = (prev: Invoice[], incoming: Invoice[]) => {
        if (!prev || prev.length === 0) return incoming;
        const existing = new Set(prev.map(i => i.id));
        const toAdd = incoming.filter(i => !existing.has(i.id));
        return [...prev, ...toAdd];
    };

    const fetchInvoices = async (cursor?: string) => {
        const isLoadMore = Boolean(cursor);
        try {
            // Only show full-page loader when not refreshing and not loading more
            if (!refreshing && !isLoadMore) setLoading(true);

            const response = await invoiceList(10, cursor);
            const fetchedInvoices: Invoice[] = response.invoices || [];

            setInvoices(prev => (isLoadMore ? mergeWithoutDuplicates(prev, fetchedInvoices) : fetchedInvoices));

            useInvoiceStore.setState({ invoiceList: (isLoadMore ? (invoices.length + fetchedInvoices.length) : fetchedInvoices.length) });

            setStats({
                paid: response.stats.paidCount,
                unpaid: response.stats.unpaidCount,
                total: response.stats.totalInvoices,
            });
            console.log("✅ Invoice data loaded:", response.stats);

            setNextCursorInvoices(response.nextPageCursor ?? null);
            setHasMoreInvoices(Boolean(response.hasMore));
        } catch (error) {
            console.log("❌ Error fetching invoices:", error);
            Alert.alert("Error", "Failed to load invoices. Please try again later.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchEstimates = async (cursor?: string) => {
        const isLoadMore = Boolean(cursor);
        try {
            if (!refreshing && !isLoadMore) setLoading(true);

            const response = await estimateList(10, cursor);
            const fetchedEstimates: Invoice[] = response.estimates || [];

            setEstimates(prev => (isLoadMore ? mergeWithoutDuplicates(prev, fetchedEstimates) : fetchedEstimates));

            setNextCursorEstimates(response.nextPageCursor ?? null);
            setHasMoreEstimates(Boolean(response.hasMore));
        } catch (error) {
            console.log("❌ Error fetching estimates:", error);
            Alert.alert("Error", "Failed to load estimates. Please try again later.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        // Initial load
        (async () => {
            await Promise.all([fetchInvoices(), fetchEstimates()]);
        })();
    }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        setNextCursorInvoices(null);
        setNextCursorEstimates(null);
        await Promise.all([fetchInvoices(), fetchEstimates()]);
    }, []);

    const filteredInvoices = invoices
        .filter(invoice => {
            const matchesSearch =
                invoice.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                invoice.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus = filterStatus === 'all' || invoice.status?.toLowerCase() === filterStatus;

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            const dateA = new Date(a.issueDate).getTime();
            const dateB = new Date(b.issueDate).getTime();
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });

    const filteredEstimates = estimates.filter(estimate =>
        estimate.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        estimate.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case "paid":
                return { bg: "#E8F5E8", text: "#2E7D2E", border: "#4CAF50" };
            case "unpaid":
                return { bg: "#FFF8E1", text: "#F57F17", border: "#FFC107" };
            case "overdue":
                return { bg: "#FFEBEE", text: "#C62828", border: "#F44336" };
            default:
                return { bg: "#F5F5F5", text: "#757575", border: "#BDBDBD" };
        }
    };

    const formatDate = (date: any) => {
        if (!date) return "N/A";
        const dateObj = date.toDate ? date.toDate() : new Date(date);
        return dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const formatAmount = (amount: number) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount || 0);

    const renderInvoiceItem = ({ item }: { item: Invoice }) => {
        const statusColors = getStatusColor(item.status);

        return (
            <Link href={`/invoice/${item.id}`} asChild>
                <TouchableOpacity
                    className="mx-4 mb-4 bg-white rounded-xl shadow-md border border-gray-100"
                    // style={{
                    //     shadowColor: '#000',
                    //     shadowOffset: { width: 0, height: 2 },
                    //     shadowOpacity: 0.1,
                    //     shadowRadius: 8,
                    //     elevation: 3,
                    // }}
                >
                    <View className="flex-row items-center justify-between p-5 pb-3">
                        <View className="flex-row items-center flex-1">
                            <View className="flex-1">
                                <Text className="text-lg font-bold text-gray-800" numberOfLines={1}>
                                    {item.clientName || "Unknown Client"}
                                </Text>
                                <Text className="text-sm text-gray-500 mt-1">
                                    Invoice #{item.invoiceNumber || "N/A"}
                                </Text>
                            </View>
                        </View>
                        <View
                            className="px-4 py-2 rounded-lg border"
                            style={{
                                backgroundColor: statusColors.bg,
                                borderColor: statusColors.border,
                                borderWidth: 1
                            }}
                        >
                            <Text
                                className="font-bold text-xs uppercase tracking-wide"
                                style={{ color: statusColors.text }}
                            >
                                {item.status || "Unknown"}
                            </Text>
                        </View>
                    </View>

                    <View className="px-5 pb-3">
                        <Text className="text-3xl font-bold text-gray-900">
                            {formatAmount(item.amount)}
                        </Text>
                    </View>

                    <View className="border-t border-gray-50 px-5 py-2">
                        <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center">
                                <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
                                <Text className="text-sm text-gray-500 ml-2">
                                    Issued {formatDate(item.issueDate)}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
                        </View>
                    </View>
                </TouchableOpacity>
            </Link>
        );
    };

    // Small skeleton card used when loading more
    const SkeletonCard = () => (
        <View className="mx-4 mb-4 bg-white rounded-2xl p-5" style={{ opacity: 0.6 }}>
            <View style={{ height: 18, width: '60%', borderRadius: 6, backgroundColor: '#EAEAEA', marginBottom: 8 }} />
            <View style={{ height: 14, width: '40%', borderRadius: 6, backgroundColor: '#F0F0F0', marginBottom: 12 }} />
            <View style={{ height: 36, width: '30%', borderRadius: 6, backgroundColor: '#EAEAEA' }} />
        </View>
    );

    return (
        <SafeAreaProvider>
            <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
                <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

                <View className="flex-row items-center justify-center mt-4">
                    <View className="bg-white/20 rounded-2xl mr-3">
                        <Image source={Images.jellylabs} className="w-10 h-10" resizeMode="contain" />
                    </View>
                    <Text className="text-black text-2xl font-bold tracking-wide">JellyInvoice</Text>
                </View>

                <View className="flex-row mx-4 gap-2 mb-4 mt-4 ">
                    {["Invoices", "Estimates"].map(tab => (
                        <TouchableOpacity
                            key={tab}
                            activeOpacity={1}
                            onPress={() => setActiveTab(tab as "Invoices" | "Estimates")}
                            className={`flex-1 py-3 items-center rounded-lg ${activeTab === tab ? "bg-black" : ""}`}
                        >
                            <Text className={`text-base font-semibold ${activeTab === tab ? "text-white" : "text-black"}`}>
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {loading ? (
                    <View className="flex-1 justify-center items-center">
                        <ActivityIndicator size="large" color="black" className="mb-4" />
                        <Text className="text-lg font-semibold text-gray-600">Loading data...</Text>
                        <Text className="text-gray-500 mt-1">Please wait a moment</Text>
                    </View>
                ) : activeTab === "Invoices" ? (
                    <FlatList
                        data={filteredInvoices}
                        renderItem={renderInvoiceItem}
                        keyExtractor={(item, index) => item.id?.toString() || item.invoiceNumber?.toString() || `item-${index}`}
                        showsVerticalScrollIndicator={false}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667eea"]} tintColor="#667eea" />}
                        onEndReachedThreshold={0.5}
                        onEndReached={async () => {
                            if (hasMoreInvoices && !loadingMoreInvoices && !refreshing) {
                                setLoadingMoreInvoices(true);
                                await fetchInvoices(nextCursorInvoices ?? undefined);
                                setLoadingMoreInvoices(false);
                            }
                        }}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        ListHeaderComponent={
                            <View className="mt-2">
                                <View className="px-4 mb-2"><Cards paid={stats.paid} unpaid={stats.unpaid} total={stats.total} /></View>
                                {/* Search Bar */}
                                <View className="mx-4 mb-2">
                                    <View className="flex-row items-center bg-white rounded-xl px-5 py-1 border border-gray-100 shadow-md">
                                        <Ionicons name="search" size={20} color="#9CA3AF" style={{ marginRight: 10 }} />
                                        <TextInput
                                            placeholder="Search clients or invoices..."
                                            className="flex-1 text-base text-gray-800"
                                            placeholderTextColor="#9CA3AF"
                                            value={searchQuery}
                                            onChangeText={setSearchQuery}
                                        />
                                        {searchQuery ? (
                                            <TouchableOpacity onPress={() => setSearchQuery("")}>
                                                <Ionicons name="close-circle" size={20} color="#D1D5DB" />
                                            </TouchableOpacity>
                                        ) : null}
                                    </View>
                                </View>

                                {/* Filter & Sort Controls */}
                                <View className="mx-4 mb-6">
                                    <View className="flex-row items-center justify-between mb-3">
                                        <Text className="text-lg font-bold text-gray-900">Invoices</Text>
                                        <TouchableOpacity
                                            onPress={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                                            className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-md"
                                        >
                                            <Text className="text-xs font-semibold text-gray-600 mr-1">
                                                {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
                                            </Text>
                                            <Ionicons
                                                name={sortOrder === 'desc' ? "arrow-down" : "arrow-up"}
                                                size={12}
                                                color="#4B5563"
                                            />
                                        </TouchableOpacity>
                                    </View>

                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                                        {(['all', 'paid', 'unpaid', 'overdue'] as const).map((status) => (
                                            <TouchableOpacity
                                                key={status}
                                                onPress={() => setFilterStatus(status)}
                                                className={`px-4 py-2 rounded-md mr-2 border ${filterStatus === status
                                                    ? 'bg-black border-black'
                                                    : 'bg-white border-gray-200'
                                                    }`}
                                            >
                                                <Text className={`text-xs font-semibold capitalize ${filterStatus === status ? 'text-white' : 'text-gray-600'
                                                    }`}>
                                                    {status}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>

                                <View className="px-4 mb-2 flex-row justify-between items-center">
                                    <Text className="text-gray-500 text-sm">
                                        {filteredInvoices.length} result{filteredInvoices.length !== 1 ? "s" : ""}
                                    </Text>
                                </View>
                            </View>
                        }
                        ListFooterComponent={
                            loadingMoreInvoices ? (
                                <View className="py-4">
                                    <ActivityIndicator size="small" color="#667eea" />
                                    {/* show 2 skeleton cards to indicate more content is loading */}
                                    <SkeletonCard />
                                    <SkeletonCard />
                                </View>
                            ) : null
                        }
                    />
                ) : (
                    <FlatList
                        data={filteredEstimates}
                        renderItem={({ item }) => (
                            <Link href={`/estimates/${item.id}`} asChild>
                                <TouchableOpacity className="mx-4 mb-4 bg-white rounded-2xl shadow-sm border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 }}>
                                    <View className="flex-row items-center justify-between p-5 pb-3">
                                        <View className="flex-1">
                                            <Text className="text-lg font-bold text-gray-800" numberOfLines={1}>{item.clientName || "Unknown Client"}</Text>
                                            <Text className="text-sm text-gray-500 mt-1">#{item.estimateNumber || "N/A"}</Text>
                                        </View>
                                    </View>

                                    <View className="px-5 pb-3">
                                        <Text className="text-3xl font-bold text-gray-900">{formatAmount(item.amount)}</Text>
                                    </View>

                                    <View className="border-t border-gray-50 px-5 py-2">
                                        <View className="flex-row items-center justify-between">
                                            <View className="flex-row items-center">
                                                <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
                                                <Text className="text-sm text-gray-500 ml-2">Issued {formatDate(item.issueDate)}</Text>
                                            </View>
                                            <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </Link>
                        )}
                        keyExtractor={(item, index) => item.id?.toString() || item.invoiceNumber?.toString() || `estimate-${index}`}
                        showsVerticalScrollIndicator={false}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667eea"]} tintColor="#667eea" />}
                        onEndReachedThreshold={0.5}
                        onEndReached={async () => {
                            if (hasMoreEstimates && !loadingMoreEstimates && !refreshing) {
                                setLoadingMoreEstimates(true);
                                await fetchEstimates(nextCursorEstimates ?? undefined);
                                setLoadingMoreEstimates(false);
                            }
                        }}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        ListEmptyComponent={<View className="flex-1 justify-center items-center px-8 py-16"><Ionicons name="document-outline" size={48} color="gray" /><Text className="text-xl font-bold text-gray-800 mb-2 text-center">No estimates yet</Text><Text className="text-gray-500 text-center text-base leading-6 mb-6">Create your first estimate to start quoting clients</Text></View>}
                        ListHeaderComponent={
                            <View>
                                <View className="mx-4 mb-6">
                                    <View className="flex-row items-center bg-white rounded-2xl px-5 py-1 border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 }}>
                                        <Ionicons name="search" size={18} color="black" style={{ marginRight: 10 }} />
                                        <TextInput placeholder="Search by client name or invoice number..." className="flex-1 text-base text-gray-700" placeholderTextColor="#9CA3AF" value={searchQuery} onChangeText={setSearchQuery} />
                                        {searchQuery ? <TouchableOpacity onPress={() => setSearchQuery("")}><Ionicons name="close-circle" size={20} color="#D1D5DB" /></TouchableOpacity> : null}
                                    </View>
                                </View>

                                <View className="px-4 mb-4">
                                    <Text className="text-2xl font-bold text-gray-900">Recent Estimates</Text>
                                    <Text className="text-gray-500 mt-1">{estimates.length} estimate{estimates.length !== 1 ? "s" : ""} found</Text>
                                </View>
                            </View>
                        }
                        ListFooterComponent={loadingMoreEstimates ? (<View className="py-4"><ActivityIndicator size="small" color="#667eea" /><SkeletonCard /><SkeletonCard /></View>) : null}
                    />
                )}

            </SafeAreaView>
        </SafeAreaProvider>
    );
}
