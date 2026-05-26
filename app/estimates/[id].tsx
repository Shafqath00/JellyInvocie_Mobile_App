import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet, Dimensions, Platform, Alert, StatusBar, ScrollView } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { estimatesDetail } from "../../service/api";
import { useEffect, useState, useRef } from "react";
import { Invoice } from "../../typescript/invoice";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';
import { WebView } from 'react-native-webview';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ANDROID_PDF_VIEWER_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.12.313/pdf.min.js"></script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      height: auto;
      background-color: #ffffff;
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    #pdf-container {
      width: 100%;
      padding: 12px 8px 12px 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-height: auto;
    }
    .page-wrapper {
      margin-bottom: 12px;
      background: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      border-radius: 4px;
      overflow: hidden;
      width: 100%;
      max-width: 100%;
    }
    .page-wrapper:last-child {
      margin-bottom: 0;
    }
    canvas.page {
      display: block;
      width: 100% !important;
      height: auto !important;
      image-rendering: -webkit-optimize-contrast;
      image-rendering: crisp-edges;
      image-rendering: pixelated;
    }
  </style>
</head>
<body>
  <div id="pdf-container"></div>

  <script>
    const DPI_SCALE = window.devicePixelRatio || 2;
    const BASE_SCALE = 3.0;
    const RENDER_SCALE = BASE_SCALE * DPI_SCALE;

    document.addEventListener("message", function(event) {
      const base64 = event.data;
      
      try {
        const pdfData = atob(base64);
        const pdfArray = new Uint8Array(pdfData.length);
        for (let i = 0; i < pdfData.length; i++) {
          pdfArray[i] = pdfData.charCodeAt(i);
        }

        pdfjsLib.getDocument({
          data: pdfArray,
          cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.12.313/cmaps/',
          cMapPacked: true
        }).promise.then(pdf => {
          const container = document.getElementById('pdf-container');
          
          const renderPage = (pageNum) => {
            if (pageNum > pdf.numPages) return;
            
            pdf.getPage(pageNum).then(page => {
              const viewport = page.getViewport({ scale: 1 });
              const containerWidth = window.innerWidth - 32;
              const scaleToFit = containerWidth / viewport.width;
              const finalScale = scaleToFit * RENDER_SCALE;
              const scaledViewport = page.getViewport({ scale: finalScale });
              
              const pageWrapper = document.createElement('div');
              pageWrapper.className = 'page-wrapper';
              
              const canvas = document.createElement('canvas');
              canvas.className = 'page';
              canvas.width = scaledViewport.width;
              canvas.height = scaledViewport.height;
              
              canvas.style.width = (scaledViewport.width / DPI_SCALE) + 'px';
              canvas.style.height = (scaledViewport.height / DPI_SCALE) + 'px';
              
              const context = canvas.getContext('2d', {
                alpha: false,
                desynchronized: true
              });
              
              context.imageSmoothingEnabled = true;
              context.imageSmoothingQuality = 'high';
              
              const renderContext = {
                canvasContext: context,
                viewport: scaledViewport,
                intent: 'display',
                enableWebGL: true,
                renderInteractiveForms: true
              };
              
              page.render(renderContext).promise.then(() => {
                pageWrapper.appendChild(canvas);
                container.appendChild(pageWrapper);
                renderPage(pageNum + 1);
              }).catch(err => {
                console.error('Error rendering page:', err);
                renderPage(pageNum + 1);
              });
            });
          };
          
          renderPage(1);
        }).catch(err => {
          console.error('Error loading PDF:', err);
          document.body.innerHTML = '<div style="padding:20px;text-align:center;color:#666;">Error loading PDF</div>';
        });
      } catch (err) {
        console.error('Error processing PDF:', err);
        document.body.innerHTML = '<div style="padding:20px;text-align:center;color:#666;">Error processing PDF</div>';
      }
    });
  </script>
</body>
</html>
`;

export default function InvoiceDetail() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [downloading, setDownloading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [pdfUri, setPdfUri] = useState<string | null>(null);
    const [pdfBase64, setPdfBase64] = useState<string | null>(null);
    const [invoiceNo, setInvoiceNo] = useState<string | null>(null);
    const [showActions, setShowActions] = useState(false);
    const [isPaid, setIsPaid] = useState(false);
    const webViewRef = useRef<WebView>(null);

    useEffect(() => {
        const fetchInvoice = async () => {
            setLoading(true);
            try {
                const invoiceData = await estimatesDetail(id as string);

                if (invoiceData?.pdfUrl) {
                    const formattedBase64 = invoiceData.pdfUrl.startsWith("data:")
                        ? invoiceData.pdfUrl
                        : `data:application/pdf;base64,${invoiceData.pdfUrl}`;

                    setPdfBase64(formattedBase64);
                    await savePDFToDevice(formattedBase64);
                }
                if (invoiceData?.estimateNo) {
                    setInvoiceNo(invoiceData.estimateNo);
                }
            } catch (error) {
                console.error("Error fetching estimate:", error);
                Alert.alert("Error", "Failed to fetch estimate details");
            } finally {
                setLoading(false);
            }
        };
        fetchInvoice();
    }, [id]);

    const savePDFToDevice = async (dataUri: string) => {
        try {
            const base64Data = dataUri.replace(/^data:application\/pdf;base64,/, "");
            const fileName = `estimate_${id}.pdf`;
            const fileUri = `${FileSystem.documentDirectory}${fileName}`;

            await FileSystem.writeAsStringAsync(fileUri, base64Data, {
                encoding: FileSystem.EncodingType.Base64
            });

            setPdfUri(fileUri);
            return fileUri;
        } catch (error) {
            console.log(error);
            return null;
        }
    };

    // const handleMarkAsPaid = () => {
    //     try {
    //         markInvoicePayed(id as string);
    //         setIsPaid(true);
    //         Toast.show({
    //             type: 'success',
    //             text1: 'Marked as Paid',
    //             text2: `Invoice #${invoiceNo || id} marked as paid`,
    //             position: 'bottom',
    //         });
    //     } catch (error) {
    //         console.error("Error marking invoice as paid:", error);
    //         Alert.alert("Error", "Failed to mark invoice as paid");
    //     }
    // };

    const handleDownload = async () => {
        if (!pdfUri) return;

        try {
            setDownloading(true);

            if (Platform.OS === 'android') {
                const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

                if (permissions.granted) {
                    const base64Data = pdfBase64?.replace(/^data:application\/pdf;base64,/, "") || "";
                    const fileName = `invoice_${invoiceNo || id}.pdf`;

                    await FileSystem.StorageAccessFramework.createFileAsync(
                        permissions.directoryUri,
                        fileName,
                        'application/pdf'
                    ).then(async (uri) => {
                        await FileSystem.writeAsStringAsync(uri, base64Data, {
                            encoding: FileSystem.EncodingType.Base64
                        });
                        Toast.show({
                            type: 'success',
                            text1: 'Download Complete',
                            text2: 'Invoice saved to Downloads',
                            position: 'bottom',
                        });
                    });
                }
            } else {
                await handleShare();
            }
        } catch (error: any) {
            console.error('Download error:', error);
            Alert.alert('Error', 'Failed to download PDF');
        } finally {
            setDownloading(false);
            setShowActions(false);
        }
    };

    const handleShare = async () => {
        if (!pdfUri) return;

        try {
            setDownloading(true);
            const canShare = await Sharing.isAvailableAsync();

            if (canShare) {
                await Sharing.shareAsync(pdfUri, {
                    mimeType: 'application/pdf',
                    dialogTitle: `estimate #${invoiceNo || id}`,
                    UTI: 'com.adobe.pdf',
                });
                Toast.show({
                    type: 'success',
                    text1: 'Shared Successfully',
                    position: 'bottom',
                });
            } else {
                Alert.alert('Saved', `Estimate saved to documents.`);
            }
        } catch (error: any) {
            Alert.alert('Error', 'Failed to share PDF');
        } finally {
            setDownloading(false);
            setShowActions(false);
        }
    };

    const handleEdit = () => {
        setShowActions(false);
        router.push(`/estimates/edit_estimate/${id}`);
    };

    const handleConvertToInvoice = () => {
        setShowActions(false);
        router.push(`/invoice/${id}`);
    };

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-gray-50">
                <View className="bg-white p-8 rounded-2xl shadow-lg items-center">
                    <ActivityIndicator size="large" color="#667eea" className="mb-4" />
                    <Text className="text-gray-700 font-semibold text-base">Loading Estimate...</Text>
                </View>
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView className="flex-1 bg-white">
                <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

                {/* Enhanced Header */}
                <View className="bg-white flex-row items-center justify-between px-5 py-4 border-b border-gray-200" >
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="p-2 -ml-2 rounded-full active:bg-gray-100"
                    >
                        <Ionicons name="arrow-back" size={24} color="#1f2937" />
                    </TouchableOpacity>

                    <View className="flex-1 items-center">
                        <Text className="text-xs font-medium text-gray-500 uppercase tracking-wide">Estimate</Text>
                        <Text className="text-lg font-bold text-gray-800">#{invoiceNo || id}</Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => setShowActions(!showActions)}
                        className="p-2 -mr-2 rounded-full active:bg-gray-100"
                    >
                        <Ionicons name="ellipsis-vertical" size={24} color="#1f2937" />
                    </TouchableOpacity>
                </View>

                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                    {/* PDF Viewer */}
                    <View className="mx-4 mt-4 rounded-xl overflow-hidden bg-white shadow-lg" style={[{ height: SCREEN_HEIGHT * 0.6 }]}>
                        {pdfBase64 ? (
                            <WebView
                                ref={webViewRef}
                                originWhitelist={["*"]}
                                source={
                                    Platform.OS === "ios"
                                        ? {
                                            html: `
                                                <html>
                                                <head>
                                                  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
                                                  <style>
                                                    * { margin:0; padding:0; box-sizing: border-box; }
                                                    html, body { height: 100%; margin:0; padding:0; background:#ffffff; }
                                                    iframe {
                                                      width: 100%;
                                                      height: 100%;
                                                      border: none;
                                                      display: block;
                                                    }
                                                  </style>
                                                </head>
                                                <body>
                                                  <iframe src="${pdfBase64}" type="application/pdf"></iframe>
                                                </body>
                                                </html>`
                                        }
                                        : { html: ANDROID_PDF_VIEWER_HTML, baseUrl: '' }
                                }
                                useWebKit={true}
                                javaScriptEnabled={true}
                                domStorageEnabled={true}
                                allowFileAccess={true}
                                allowUniversalAccessFromFileURLs={true}
                                mixedContentMode="always"
                                androidLayerType="hardware"
                                onLoadEnd={() => {
                                    if (Platform.OS === "android" && pdfBase64) {
                                        const onlyBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, "");
                                        webViewRef.current?.postMessage(onlyBase64);
                                    }
                                }}
                                onError={(syntheticEvent) => {
                                    const { nativeEvent } = syntheticEvent;
                                    console.error('WebView error: ', nativeEvent);
                                }}
                            />
                        ) : (
                            <View className="flex-1 justify-center items-center">
                                <Ionicons name="document-outline" size={64} color="#d1d5db" />
                                <Text className="text-gray-400 mt-4 font-medium">No PDF Found</Text>
                            </View>
                        )}
                    </View>

                    {/* Invoice Details Section */}
                    <View className="mx-4 mt-4 mb-24">
                        {/* Payment Status Card */}
                        {/* <View className="bg-white rounded-xl p-5 mb-4 shadow-lg" >
                            <View className="flex-row items-center justify-between mb-4">
                                <Text className="text-base font-semibold text-gray-800">Payment Status</Text>
                                <View className={`px-3 py-1.5 rounded-full ${isPaid ? 'bg-green-100' : 'bg-amber-100'}`}>
                                    <Text className={`text-xs font-semibold ${isPaid ? 'text-green-700' : 'text-amber-700'}`}>
                                        {isPaid ? 'PAID' : 'UNPAID'}
                                    </Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={handleMarkAsPaid}
                                className="flex-row items-center justify-center py-3.5 rounded-lg"
                                style={isPaid ? styles.unpaidButton : styles.paidButton}
                                activeOpacity={0.8}
                            >
                                <Ionicons
                                    name={isPaid ? "close-circle-outline" : "checkmark-circle"}
                                    size={22}
                                    color="white"
                                />
                                <Text className="text-white font-semibold text-base ml-2">
                                    {isPaid ? 'Mark as Unpaid' : 'Mark as Paid'}
                                </Text>
                            </TouchableOpacity>
                        </View> */}

                        {/* Quick Actions Card */}
                        {/* <View className="bg-white rounded-xl p-5" style={styles.detailCard}>
                            <Text className="text-base font-semibold text-gray-800 mb-4">Quick Actions</Text>
                            
                            <TouchableOpacity
                                onPress={handleDownload}
                                disabled={downloading}
                                className="flex-row items-center py-3.5 px-4 bg-gray-50 rounded-lg mb-3 active:bg-gray-100"
                            >
                                {downloading ? (
                                    <ActivityIndicator size="small" color="#667eea" />
                                ) : (
                                    <Ionicons name="download-outline" size={22} color="#667eea" />
                                )}
                                <Text className="text-gray-700 font-medium text-base ml-3 flex-1">Download PDF</Text>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleShare}
                                disabled={downloading}
                                className="flex-row items-center py-3.5 px-4 bg-gray-50 rounded-lg mb-3 active:bg-gray-100"
                            >
                                <Ionicons name="share-social-outline" size={22} color="#667eea" />
                                <Text className="text-gray-700 font-medium text-base ml-3 flex-1">Share Invoice</Text>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleEdit}
                                className="flex-row items-center py-3.5 px-4 bg-gray-50 rounded-lg active:bg-gray-100"
                            >
                                <Ionicons name="create-outline" size={22} color="#667eea" />
                                <Text className="text-gray-700 font-medium text-base ml-3 flex-1">Edit Invoice</Text>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View> */}
                    </View>
                </ScrollView>

                {/* Action Menu Overlay */}
                {showActions && (
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => setShowActions(false)}
                        className="absolute inset-0 bg-black/20"
                    >
                        <View
                            className="absolute top-20 right-4 bg-white rounded-xl overflow-hidden"
                            style={styles.actionMenu}
                        >
                            <TouchableOpacity
                                onPress={handleDownload}
                                disabled={downloading}
                                className="flex-row items-center px-5 py-4 active:bg-gray-50 border-b border-gray-100"
                            >
                                {downloading ? (
                                    <ActivityIndicator size="small" color="#667eea" />
                                ) : (
                                    <Ionicons name="download-outline" size={22} color="#667eea" />
                                )}
                                <Text className="ml-3 text-gray-700 font-medium text-base">Download</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleShare}
                                disabled={downloading}
                                className="flex-row items-center px-5 py-4 active:bg-gray-50 border-b border-gray-100"
                            >
                                <Ionicons name="share-social-outline" size={22} color="#667eea" />
                                <Text className="ml-3 text-gray-700 font-medium text-base">Share</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleEdit}
                                className="flex-row items-center px-5 py-4 active:bg-gray-50 border-b border-gray-100"
                            >
                                <Ionicons name="create-outline" size={22} color="#667eea" />
                                <Text className="ml-3 text-gray-700 font-medium text-base">Edit Estimate</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                onPress={handleConvertToInvoice}
                                className="flex-row items-center px-5 py-4 active:bg-gray-50"
                            >
                                <Ionicons name="document-text-outline" size={22} color="#667eea" />
                                <Text className="ml-3 text-gray-700 font-medium text-base">Convert to Invoice</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                )}

            </SafeAreaView>
            <Toast />
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    // headerShadow: {
    //     shadowColor: "#000",
    //     shadowOffset: { width: 0, height: 2 },
    //     shadowOpacity: 0.05,
    //     shadowRadius: 3,
    //     elevation: 3,
    // },
    pdfContainer: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    detailCard: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    paidButton: {
        backgroundColor: '#10b981',
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },
    unpaidButton: {
        backgroundColor: '#ef4444',
        shadowColor: '#ef4444',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },
    actionMenu: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
        minWidth: 200,
    },
});