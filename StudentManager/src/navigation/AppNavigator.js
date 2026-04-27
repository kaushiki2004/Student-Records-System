// src/navigation/AppNavigator.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";

import ListScreen from "../screens/ListScreen";
import AddEditScreen from "../screens/AddEditScreen";
import DetailScreen from "../screens/DetailScreen";
import AnalyticsScreen from "../screens/AnalyticsScreen";
import RiskScreen from "../screens/RiskScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// ─── Tab bar icon ─────────────────────────────────────────────────────────────
function TabIcon({ label, icon, focused }) {
  return (
    <View style={styles.tabIconWrapper}>
      <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
        {icon}
      </Text>
      <Text
        style={[styles.tabLabel, focused && styles.tabLabelFocused]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

// ─── Students stack ───────────────────────────────────────────────────────────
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

// ─── Root navigator ───────────────────────────────────────────────────────────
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
              <TabIcon label="Students" icon="☰" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Analytics"
          component={AnalyticsScreen}
          options={{
            headerShown: true,
            headerTitle: "Analytics",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: { fontWeight: "700", fontSize: 17 },
            headerShadowVisible: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Analytics" icon="◎" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Risk"
          component={RiskScreen}
          options={{
            headerShown: true,
            headerTitle: "Risk & Holds",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: { fontWeight: "700", fontSize: 17 },
            headerShadowVisible: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Risk" icon="⚠" focused={focused} />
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
    height: 85, // increased from 70
    paddingBottom: 20, // room for home indicator on iPhone
    paddingTop: 8,
  },
  tabIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: 80, // fixed width prevents label wrapping
  },
  tabIcon: {
    fontSize: 20,
    color: "#bbb",
    marginBottom: 3,
  },
  tabIconFocused: {
    color: "#4a90d9",
  },
  tabLabel: {
    fontSize: 11,
    color: "#bbb",
    fontWeight: "500",
    textAlign: "center",
  },
  tabLabelFocused: {
    color: "#4a90d9",
    fontWeight: "600",
  },
});
