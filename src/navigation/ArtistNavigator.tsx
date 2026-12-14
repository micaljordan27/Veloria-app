import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Calendar, ClipboardList, LayoutDashboard, Menu, MessageCircle, Ticket } from 'lucide-react-native';
import { useTheme } from '../components/theme/ThemeProvider';
import { useRealtimeArtist, useResponsiveLayout } from '../hooks';
import type { ArtistStackParamList, ArtistTabParamList } from '../types/navigation';
import {
  ArtistBookingsScreen,
  BookingDetailScreen,
  CalendarScreen,
  DashboardScreen,
  ManualBookingScreen,
  QueueConsoleScreen,
} from '../screens/artist/ArtistMainScreens';
import {
  ArtistConsultationDetailScreen,
  ConsultationsInboxScreen,
  CustomersCRMScreen,
  InboxScreen,
  PortfolioScreen,
  ServicesManagerScreen,
  StaffManagerScreen,
  WaThreadScreen,
} from '../screens/artist/ArtistInboxAndCatalogScreens';
import {
  ArtistDeleteAccountScreen,
  ArtistGroupDetailScreen,
  ArtistGroupsListScreen,
  ArtistInviteScreen,
  ArtistNotificationsScreen,
  ArtistReminderSettingsScreen,
  BusinessProfileScreen,
  EarningsScreen,
  LoyaltyManagerScreen,
  MembershipsManagerScreen,
  MoreScreen,
  PackagesManagerScreen,
  SellerOrdersScreen,
  SellerProductsScreen,
  SellerShopScreen,
  ServiceAreaScreen,
  WorkingHoursScreen,
} from '../screens/artist/ArtistGrowthAndSettingsScreens';

const Tab = createBottomTabNavigator<ArtistTabParamList>();
const Stack = createNativeStackNavigator<ArtistStackParamList>();

function ArtistTabs() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const iconSize = layout.isCompact ? 18 : 20;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.primary,
        tabBarInactiveTintColor: tokens.mutedFg,
        tabBarStyle: {
          backgroundColor: tokens.card,
          borderTopColor: tokens.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: layout.tabBarHeight + 4,
          paddingBottom: layout.tabBarBottomPadding,
          paddingTop: 6,
        },
        tabBarItemStyle: { minWidth: 0, paddingHorizontal: 1 },
        tabBarLabelStyle: { fontSize: layout.isCompact ? 9 : 10, fontWeight: '700', marginTop: 2 },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: layout.isCompact ? 'Home' : 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <LayoutDashboard size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="BookingsTab"
        component={ArtistBookingsScreen}
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <ClipboardList size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="QueueTab"
        component={QueueConsoleScreen}
        options={{
          title: 'Queue',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Ticket size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Calendar size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="InboxTab"
        component={InboxScreen}
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <MessageCircle size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 18, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Menu size={iconSize} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function ArtistNavigator() {
  useRealtimeArtist();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ArtistTabs" component={ArtistTabs} />
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      <Stack.Screen name="ManualBooking" component={ManualBookingScreen} />
      <Stack.Screen name="WaThread" component={WaThreadScreen} />
      <Stack.Screen name="StaffManager" component={StaffManagerScreen} />
      <Stack.Screen name="ServicesManager" component={ServicesManagerScreen} />
      <Stack.Screen name="Portfolio" component={PortfolioScreen} />
      <Stack.Screen name="CustomersCRM" component={CustomersCRMScreen} />
      <Stack.Screen name="ConsultationsInbox" component={ConsultationsInboxScreen} />
      <Stack.Screen name="ConsultationDetail" component={ArtistConsultationDetailScreen} />
      <Stack.Screen name="PackagesManager" component={PackagesManagerScreen} />
      <Stack.Screen name="GroupsList" component={ArtistGroupsListScreen} />
      <Stack.Screen name="GroupDetail" component={ArtistGroupDetailScreen} />
      <Stack.Screen name="LoyaltyManager" component={LoyaltyManagerScreen} />
      <Stack.Screen name="MembershipsManager" component={MembershipsManagerScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="ServiceArea" component={ServiceAreaScreen} />
      <Stack.Screen name="WorkingHours" component={WorkingHoursScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="SellerShop" component={SellerShopScreen} />
      <Stack.Screen name="SellerProducts" component={SellerProductsScreen} />
      <Stack.Screen name="SellerOrders" component={SellerOrdersScreen} />
      <Stack.Screen name="Notifications" component={ArtistNotificationsScreen} />
      <Stack.Screen name="ReminderSettings" component={ArtistReminderSettingsScreen} />
      <Stack.Screen name="Invite" component={ArtistInviteScreen} />
      <Stack.Screen name="DeleteAccount" component={ArtistDeleteAccountScreen} />
    </Stack.Navigator>
  );
}
