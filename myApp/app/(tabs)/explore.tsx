import { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, Alert } from 'react-native';

import { Collapsible } from '@/components/ui/collapsible';
import { ExternalLink } from '@/components/external-link';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedTextInput } from '@/components/themed-text-input';

// Mock data
interface BillingRecord {
  id: string;
  year: string;
  month: string;
  status: string;
  previousReading: string;
  presentReading: string;
  waterConsumption: string;
  waterCharge: string;
  surcharge: string;
  overallTotal: string;
  processedBy: string;
  createdAt: Date;
}

interface Consumer {
  id: string;
  consumerName: string;
  location: string;
  wsin: string;
  serviceType: string;
  billingRecords: BillingRecord[];
}

const MOCK_CONSUMERS: Consumer[] = [
  {
    id: '1',
    consumerName: 'Juan Dela Cruz',
    location: 'LOTAO',
    wsin: '1001',
    serviceType: 'residential',
    billingRecords: [
      {
        id: '1',
        year: '2024',
        month: 'January',
        status: 'normal',
        previousReading: '100',
        presentReading: '110',
        waterConsumption: '10',
        waterCharge: '137.50',
        surcharge: '0.00',
        overallTotal: '137.50',
        processedBy: 'Admin',
        createdAt: new Date('2024-01-15')
      }
    ]
  },
  {
    id: '2',
    consumerName: 'Maria Santos',
    location: 'CENTRAL',
    wsin: '1002',
    serviceType: 'commercial',
    billingRecords: [
      {
        id: '1',
        year: '2024',
        month: 'January',
        status: 'normal',
        previousReading: '200',
        presentReading: '225',
        waterConsumption: '25',
        waterCharge: '500.00',
        surcharge: '10.00',
        overallTotal: '510.00',
        processedBy: 'Admin',
        createdAt: new Date('2024-01-16')
      }
    ]
  }
];

export default function ExploreScreen() {
  const [consumers, setConsumers] = useState<Consumer[]>(MOCK_CONSUMERS);
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredConsumers, setFilteredConsumers] = useState<Consumer[]>(MOCK_CONSUMERS);

  useEffect(() => {
    if (searchTerm) {
      const filtered = consumers.filter(consumer =>
        consumer.consumerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        consumer.wsin.includes(searchTerm) ||
        consumer.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredConsumers(filtered);
    } else {
      setFilteredConsumers(consumers);
    }
  }, [searchTerm, consumers]);

  const handleViewDetails = (consumer: Consumer) => {
    setSelectedConsumer(consumer);
    Alert.alert(
      'Consumer Details',
      `Name: ${consumer.consumerName}\nWSIN: ${consumer.wsin}\nLocation: ${consumer.location}\nType: ${consumer.serviceType}`
    );
  };

  const handleRefresh = () => {
    // Simulate refresh
    Alert.alert('Success', 'Records refreshed!');
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Consumer Records</ThemedText>
      </ThemedView>

      <ThemedText>
        View and manage all consumer records and billing history.
      </ThemedText>

      {/* Search Bar */}
      <ThemedView style={styles.searchContainer}>
        <ThemedTextInput
          value={searchTerm}
          onChangeText={(text: string) => setSearchTerm(text)}
          placeholder="Search by name, WSIN, or location..."
        />
        <ThemedTextInput
          type="button"
          onPress={handleRefresh}
          title="Refresh"
        />
      </ThemedView>

      {/* Consumer Records */}
      <ThemedView style={styles.recordsContainer}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Consumer Records ({filteredConsumers.length})
        </ThemedText>

        {filteredConsumers.map((consumer) => (
          <Collapsible key={consumer.id} title={consumer.consumerName}>
            <ThemedView style={styles.consumerInfo}>
              <ThemedView style={styles.infoRow}>
                <ThemedText type="defaultSemiBold">WSIN:</ThemedText>
                <ThemedText>{consumer.wsin}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText type="defaultSemiBold">Location:</ThemedText>
                <ThemedText>{consumer.location}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText type="defaultSemiBold">Service Type:</ThemedText>
                <ThemedText style={{
                  color: consumer.serviceType === 'residential' ? 'green' : 'blue'
                }}>
                  {consumer.serviceType}
                </ThemedText>
              </ThemedView>

              {/* Billing Records */}
              <ThemedText type="subtitle" style={styles.billingTitle}>
                Billing History ({consumer.billingRecords.length})
              </ThemedText>

              {consumer.billingRecords.map((record) => (
                <ThemedView key={record.id} style={styles.billingRecord}>
                  <ThemedView style={styles.recordRow}>
                    <ThemedText>Period:</ThemedText>
                    <ThemedText>{record.month} {record.year}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.recordRow}>
                    <ThemedText>Consumption:</ThemedText>
                    <ThemedText>{record.waterConsumption} m³</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.recordRow}>
                    <ThemedText>Total Charge:</ThemedText>
                    <ThemedText type="defaultSemiBold">₱{record.overallTotal}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.recordRow}>
                    <ThemedText>Status:</ThemedText>
                    <ThemedText style={{
                      color: record.status === 'defect' ? 'red' : 'green'
                    }}>
                      {record.status}
                    </ThemedText>
                  </ThemedView>
                </ThemedView>
              ))}

              <ThemedView style={styles.actionContainer}>
                <ThemedTextInput
                  type="button"
                  onPress={() => handleViewDetails(consumer)}
                  title="View Full Details"
                />
              </ThemedView>
            </ThemedView>
          </Collapsible>
        ))}

        {filteredConsumers.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText>No consumer records found</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              Try adjusting your search terms
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>

      <Collapsible title="System Information">
        <ThemedText>
          This water billing system manages consumer records and billing calculations
          for the Municipality of Liloan, Southern Leyte.
        </ThemedText>
        <ExternalLink href="https://example.com">
          <ThemedText type="link">View Documentation</ThemedText>
        </ExternalLink>
      </Collapsible>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  recordsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  consumerInfo: {
    gap: 8,
    paddingLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billingTitle: {
    marginTop: 12,
    marginBottom: 8,
  },
  billingRecord: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 4,
  },
  recordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionContainer: {
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    gap: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
  },
});