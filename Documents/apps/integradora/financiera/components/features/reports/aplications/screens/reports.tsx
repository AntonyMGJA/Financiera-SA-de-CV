import React from "react";
import { View, Text, ScrollView, Dimensions } from "react-native";
import { BarChart, LineChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function ReportesScreen() {
  const dataPagos = {
    labels: ["Ene", "Feb", "Mar", "Abr", "May"],
    datasets: [{ data: [500, 750, 900, 300, 1200] }],
  };

  const dataClientes = [
    { name: "Activos", population: 60, color: "#4ade80", legendFontColor: "#333", legendFontSize: 14 },
    { name: "Morosos", population: 25, color: "#f87171", legendFontColor: "#333", legendFontSize: 14 },
    { name: "Finalizados", population: 15, color: "#60a5fa", legendFontColor: "#333", legendFontSize: 14 },
  ];

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 }}>
        Reportes Financieros Interactivos
      </Text>

      <Text style={{ fontSize: 18, marginBottom: 10 }}>Pagos por mes</Text>
      <BarChart
        data={dataPagos}
        width={screenWidth - 30}
        height={220}
        chartConfig={{
          backgroundColor: "#1e293b",
          backgroundGradientFrom: "#1e293b",
          backgroundGradientTo: "#334155",
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          labelColor: () => "#fff",
        }}
        style={{ borderRadius: 12 }}
      />

      <Text style={{ fontSize: 18, marginVertical: 20 }}>Distribución de clientes</Text>
      <PieChart
        data={dataClientes}
        width={screenWidth - 30}
        height={220}
        accessor={"population"}
        backgroundColor={"transparent"}
        paddingLeft={"10"}
        chartConfig={{
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
      />
    </ScrollView>
  );
}
