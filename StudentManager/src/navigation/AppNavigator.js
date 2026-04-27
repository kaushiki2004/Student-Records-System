// src/navigation/AppNavigator.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";

import ListScreen from "../screens/ListScreen";
import AddEditScreen from "../screens/AddEditScreen";
import DetailScreen from "../screens/DetailScreen";

// ─── Temporary placeholders (replaced in Phase 7 + 8) ────────────────────────
function PlaceholderScreen({ title }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>{title}</Text>
      <Text style={styles.placeholderSub}>Coming in next phase</Text>
    </View>
  );
}

function AnalyticsPlaceholder() {
  return <PlaceholderScreen title="Analytics" />;
}

function RiskPlaceholder() {
  return <PlaceholderScreen title="Risk & Holds" />;
}

// ─── Tab + Stack ──────────────────────────────────────────────────────────────
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabIcon({ label, focused }) {
  const icons = { Students: "☰", Analytics: "◎", Risk: "⚠" };
  return (
    <View style={styles.tabIconWrapper}>
      <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
        {icons[label] ?? "●"}
      </Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {label}
      </Text>
    </View>
  );
}

function StudentsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#fff" },
        headerTintColor: "#1a1a1a",
        headerTitleStyle: { fontWeight: "700", fontSize: 17 },
        headerShadowVisible: false,
        cardStyle: { backgroundColor: "#f7f7f7" },
      }}
    >
      <Stack.Screen
        name="List"
        component={ListScreen}
        options={{ title: "Students" }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={({ route }) => ({
          title: route.params?.studentName ?? "Student Detail",
        })}
      />
      <Stack.Screen
        name="AddEdit"
        component={AddEditScreen}
        options={({ route }) => ({
          title: route.params?.studentId ? "Edit Student" : "Add Student",
        })}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Students"
          component={StudentsStack}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Students" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Analytics"
          component={AnalyticsPlaceholder}
          options={{
            headerShown: true,
            headerTitle: "Analytics",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: { fontWeight: "700", fontSize: 17 },
            headerShadowVisible: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Analytics" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Risk"
          component={RiskPlaceholder}
          options={{
            headerShown: true,
            headerTitle: "Risk & Holds",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: { fontWeight: "700", fontSize: 17 },
            headerShadowVisible: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Risk" focused={focused} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#efefef",
    height: 70,
    paddingBottom: 8,
  },
  tabIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 6,
  },
  tabIcon: { fontSize: 18, color: "#bbb" },
  tabIconFocused: { color: "#4a90d9" },
  tabLabel: { fontSize: 10, color: "#bbb", marginTop: 2, fontWeight: "500" },
  tabLabelFocused: { color: "#4a90d9" },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f7f7f7",
  },
  placeholderText: { fontSize: 20, fontWeight: "700", color: "#333" },
  placeholderSub: { fontSize: 14, color: "#999", marginTop: 6 },
});
