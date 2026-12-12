import * as React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Calendar, ClipboardList, LayoutDashboard, Menu, MessageCircle, Ticket } from 'lucide-react-native';
import { useTheme } from '../components/theme/ThemeProvider';
import { useRealtimeArtist } from '../hooks';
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
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.primary,
        tabBarInactiveTintColor: tokens.mutedFg,
        tabBarStyle: {
          backgroundColor: tokens.card,
          borderTopColor: tokens.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} /> }}
      />
      <Tab.Screen
        name="BookingsTab"
        component={ArtistBookingsScreen}
        options={{ title: 'Bookings', tabBarIcon: ({ color, size }) => <ClipboardList size={size} color={color} /> }}
      />
      <Tab.Screen
        name="QueueTab"
        component={QueueConsoleScreen}
        options={{ title: 'Queue', tabBarIcon: ({ color, size }) => <Ticket size={size} color={color} /> }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{ title: 'Calendar', tabBarIcon: ({ color, size }) => <Calendar size={size} color={color} /> }}
      />
      <Tab.Screen
        name="InboxTab"
        component={InboxScreen}
        options={{ title: 'Inbox', tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} /> }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{ title: 'More', tabBarIcon: ({ color, size }) => <Menu size={size} color={color} /> }}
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
