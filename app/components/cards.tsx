import { Text, View } from "react-native";

interface CardsProps {
  paid: number;
  unpaid: number;
  total: number;
}

export default function Cards({ paid, unpaid, total }: CardsProps) {
  return (
    <View >
      <View
        className="flex-row items-center justify-between p-5 rounded-xl bg-white shadow-md"
      >
        {/* Paid */}
        <View className="flex-col items-center">
          <Text className="text-xl font-semibold text-gray-800">{paid}</Text>
          <Text className="text-sm text-gray-500">Paid</Text>
        </View>

        {/* Unpaid */}
        <View className="flex-col items-center">
          <Text className="text-xl font-semibold text-gray-800">{unpaid}</Text>
          <Text className="text-sm text-gray-500">Unpaid</Text>
        </View>

        {/* Total */}
        <View className="flex-col items-center">
          <Text className="text-xl font-semibold text-gray-800">{total}</Text>
          <Text className="text-sm text-gray-500">Total</Text>
        </View>
      </View>
    </View>
  );
}
