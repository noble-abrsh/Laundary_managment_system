import React from 'react';
import {
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth';
import { DashboardScreen } from '../screens/dashboard';
import {
  CustomerDetailsScreen,
  CustomerFormScreen,
  CustomerListScreen,
} from '../screens/customers';

import {
  CreateOrderScreen,
  OrderDetailsScreen,
  OrderListScreen,
  OrderStatusScreen,
} from '../screens/orders';
import { PaymentUnavailableScreen } from '../screens/payments';
import { ReportsScreen } from '../screens/reports';
import { useAuth, useTheme } from '../context';
import { ThemeToggle } from '../components/common';
import { StatusBar } from 'react-native';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();
const CustomerStack = createNativeStackNavigator();
const OrderStack = createNativeStackNavigator();
const ReportStack = createNativeStackNavigator();
const PaymentStack = createNativeStackNavigator();

function DashboardNavigator() {
  const stackOptions = useStackOptions();
  return (
    <DashboardStack.Navigator screenOptions={stackOptions}>
      <DashboardStack.Screen
        name="DashboardHome"
        options={{ title: 'Dashboard' }}
      >
        {({ navigation }) => (
          <DashboardScreen
            onAddCustomer={() =>
              navigation.navigate('Customers', {
                screen: 'CustomerForm',
                initial: false,
              })
            }
            onViewCustomers={() =>
              navigation.navigate('Customers', {
                screen: 'CustomerList',
                params: { dashboardClearFilters: true },
                initial: false,
              })
            }
            onCreateOrder={() =>
              navigation.navigate('Orders', {
                screen: 'CreateOrder',
              })
            }
            onViewOrder={(orderId) =>
              navigation.navigate('Orders', {
                screen: 'OrderDetails',
                params: { orderId },
              })
            }
            onViewOrders={() =>
              navigation.navigate('Orders', {
                screen: 'OrderList',
                params: { dashboardFilter: 'all' },
              })
            }
            onViewOrdersByStatus={(status) =>
              navigation.navigate('Orders', {
                screen: 'OrderList',
                params: { dashboardFilter: status },
              })
            }
            onViewRevenue={(date) =>
              navigation.navigate('Reports', {
                screen: 'ReportsOverview',
                params: { dashboardRevenueDate: date },
              })
            }
          />
        )}
      </DashboardStack.Screen>
    </DashboardStack.Navigator>
  );
}

function CustomersNavigator() {
  const stackOptions = useStackOptions();
  return (
    <CustomerStack.Navigator
      initialRouteName="CustomerList"
      screenOptions={stackOptions}
    >
      <CustomerStack.Screen name="CustomerList" options={{ title: 'Customers' }}>
        {({ navigation, route }) => (
          <CustomerListScreen
            navigation={navigation}
            onAddCustomer={() => navigation.push('CustomerForm')}
            onViewCustomer={(customerId) =>
              navigation.navigate('CustomerDetails', { customerId })
            }
            route={route}
          />
        )}
      </CustomerStack.Screen>
      <CustomerStack.Screen
        name="CustomerDetails"
        options={{ title: 'Customer details' }}
      >
        {({ navigation, route }) => (
          <CustomerDetailsScreen
            customerId={route.params.customerId}
            onDeleted={() => navigation.goBack()}
            onEdit={(customerId) =>
              navigation.push('CustomerForm', { customerId })
            }
            onViewOrder={(orderId) =>
              navigation.navigate('Orders', {
                screen: 'OrderDetails',
                params: { orderId },
              })
            }
          />
        )}
      </CustomerStack.Screen>
      <CustomerStack.Screen
        name="CustomerForm"
        options={({ route }) => ({
          title: route.params?.customerId ? 'Edit customer' : 'Add customer',
          headerBackVisible: true,
        })}
      >
        {({ navigation, route }) => (
          <CustomerFormScreen
            customerId={route.params?.customerId}
            onSaved={() => navigation.goBack()}
          />
        )}
      </CustomerStack.Screen>
    </CustomerStack.Navigator>
  );
}

function OrdersNavigator() {
  const stackOptions = useStackOptions();
  return (
    <OrderStack.Navigator screenOptions={stackOptions}>
      <OrderStack.Screen name="OrderList" options={{ title: 'Orders' }}>
        {({ navigation, route }) => (
          <OrderListScreen
            navigation={navigation}
            onCreateOrder={() => navigation.navigate('CreateOrder')}
            onViewOrder={(orderId) =>
              navigation.navigate('OrderDetails', { orderId })
            }
            route={route}
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="CreateOrder"
        options={{ title: 'Create order' }}
      >
        {({ navigation }) => (
          <CreateOrderScreen
            navigation={navigation}
            onCreated={() => {}}
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="OrderDetails"
        options={{ title: 'Order details' }}
      >
        {({ navigation, route }) => (
          <OrderDetailsScreen
            navigation={navigation}
            onDeleted={() => navigation.goBack()}
            route={route}
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="OrderStatus"
        options={{ title: 'Order status' }}
      >
        {({ route }) => <OrderStatusScreen route={route} />}
      </OrderStack.Screen>
    </OrderStack.Navigator>
  );
}

function ReportsNavigator() {
  const stackOptions = useStackOptions();
  return (
    <ReportStack.Navigator screenOptions={stackOptions}>
      <ReportStack.Screen name="ReportsOverview" options={{ title: 'Reports' }}>
        {({ navigation, route }) => (
          <ReportsScreen navigation={navigation} route={route} />
        )}
      </ReportStack.Screen>
    </ReportStack.Navigator>
  );
}

function PaymentsNavigator() {
  const stackOptions = useStackOptions();
  return (
    <PaymentStack.Navigator screenOptions={stackOptions}>
      <PaymentStack.Screen
        name="PaymentsOverview"
        options={{ title: 'Payments' }}
      >
        {() => <PaymentUnavailableScreen />}
      </PaymentStack.Screen>
    </PaymentStack.Navigator>
  );
}

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardNavigator} />
      <Tab.Screen name="Customers" component={CustomersNavigator} />
      <Tab.Screen name="Orders" component={OrdersNavigator} />
      <Tab.Screen name="Reports" component={ReportsNavigator} />
      <Tab.Screen name="Payments" component={PaymentsNavigator} />
    </Tab.Navigator>
  );
}

function useStackOptions() {
  const { colors } = useTheme();
  return {
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
    headerTitleStyle: { color: colors.text },
    headerShadowVisible: true,
    headerRight: () => <ThemeToggle />,
  };
}

function LoginRoute() {
  const auth = useAuth();
  return (
    <LoginScreen
      authUnavailable={auth.authUnavailable}
      onLogin={auth.login}
    />
  );
}

export default function AppNavigator() {
  const auth = useAuth();
  const { colors, isDark } = useTheme();
  const navigationTheme = {
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <>
      <StatusBar
        backgroundColor={colors.surface}
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      <NavigationContainer theme={navigationTheme}>
        <RootStack.Navigator
          initialRouteName={auth.authenticationRequired ? 'Login' : 'Main'}
        >
          <RootStack.Screen
            name="Login"
            component={LoginRoute}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
        </RootStack.Navigator>
      </NavigationContainer>
    </>
  );
}
