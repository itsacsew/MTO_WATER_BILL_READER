import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { Platform, StyleSheet, ScrollView, Alert } from 'react-native';
import { Link } from 'expo-router';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ThemedTextInput } from '@/components/themed-text-input';
import { ExternalLink } from '@/components/external-link';

// Mock data for demonstration
const MOCK_CONSUMERS = [
  { id: '1', consumerName: 'Juan Dela Cruz', location: 'LOTAO', wsin: '1001', serviceType: 'residential' },
  { id: '2', consumerName: 'Maria Santos', location: 'CENTRAL', wsin: '1002', serviceType: 'commercial' },
  { id: '3', consumerName: 'Pedro Reyes', location: 'PALAWAN', wsin: '1003', serviceType: 'residential' },
];

const LOCATIONS = [
  'LOTAO', 'CENTRAL', 'PALAWAN', 'CADUCAN', 'MORYO-MORYO',
  'HIGHWAY', 'BUSAY', 'DUWANGAN', 'SAN ROQUE', 'SAN ISIDRO', 'CALIAN'
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS = Array.from({ length: 19 }, (_, i) => (2012 + i).toString());

interface Consumer {
  id: string;
  consumerName: string;
  location: string;
  wsin: string;
  serviceType: string;
}

interface ConsumerData {
  consumerType: string;
  serviceType: string;
  consumerName: string;
  location: string;
  year: string;
  month: string;
  wsin: string;
  status: string;
  previousReading: string;
  presentReading: string;
  waterConsumption: string;
  waterCharge: string;
  surcharge: string;
  includeSurcharge: boolean;
  overallTotal: string;
  commercialFeeType: string;
}

export default function HomeScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [consumerData, setConsumerData] = useState<ConsumerData>({
    consumerType: 'new',
    serviceType: 'residential',
    consumerName: '',
    location: '',
    year: '',
    month: '',
    wsin: '',
    status: '',
    previousReading: '',
    presentReading: '',
    waterConsumption: '',
    waterCharge: '',
    surcharge: '',
    includeSurcharge: false,
    overallTotal: '',
    commercialFeeType: 'latest'
  });
  const [consumers, setConsumers] = useState<Consumer[]>(MOCK_CONSUMERS);
  const [filteredConsumers, setFilteredConsumers] = useState<Consumer[]>(MOCK_CONSUMERS);
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null);
  const [readingsCalculated, setReadingsCalculated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (consumerData.consumerType === 'old' && (consumerData.consumerName || consumerData.location)) {
      const filtered = consumers.filter(consumer => {
        const nameMatch = consumerData.consumerName ?
          consumer.consumerName.toLowerCase().includes(consumerData.consumerName.toLowerCase()) : true;
        const locationMatch = consumerData.location ?
          consumer.location === consumerData.location : true;
        return nameMatch && locationMatch;
      });
      setFilteredConsumers(filtered);
    } else {
      setFilteredConsumers(consumers);
    }
  }, [consumerData.consumerName, consumerData.location, consumerData.consumerType]);

  const handleInputChange = (name: keyof ConsumerData, value: any) => {
    setConsumerData(prev => ({
      ...prev,
      [name]: value
    }));

    if ((name === 'previousReading' || name === 'presentReading' || name === 'includeSurcharge') && readingsCalculated) {
      setReadingsCalculated(false);
      setConsumerData(prev => ({
        ...prev,
        waterConsumption: '',
        waterCharge: '',
        surcharge: '',
        overallTotal: ''
      }));
    }
  };

  const handleConsumerSelect = (consumer: Consumer) => {
    setSelectedConsumer(consumer);
    setConsumerData(prev => ({
      ...prev,
      consumerName: consumer.consumerName,
      location: consumer.location,
      wsin: consumer.wsin,
      serviceType: consumer.serviceType
    }));
    Alert.alert('Success', `Selected consumer: ${consumer.consumerName}`);
  };

  const calculateCommercialFee = (consumption: number, feeType: string) => {
    let charge = 0;
    switch (feeType) {
      case 'latest':
        if (consumption <= 10) charge = 150;
        else if (consumption <= 20) charge = 150 + ((consumption - 10) * 20);
        else charge = 350 + ((consumption - 20) * 30);
        break;
      case 'lastYear':
        if (consumption <= 15) charge = consumption * 15;
        else charge = 150 + ((consumption - 10) * 20);
        break;
      case 'old':
        if (consumption <= 10) charge = 150;
        else charge = 150 + ((consumption - 10) * 20);
        break;
      default:
        charge = 0;
    }
    return charge;
  };

  const handleCalculateReadings = () => {
    if (!consumerData.previousReading || !consumerData.presentReading) {
      Alert.alert('Error', 'Please enter both previous and present readings');
      return;
    }

    const prev = parseFloat(consumerData.previousReading);
    const present = parseFloat(consumerData.presentReading);

    if (isNaN(prev) || isNaN(present)) {
      Alert.alert('Error', 'Please enter valid numbers for readings');
      return;
    }

    if (present < prev) {
      Alert.alert('Error', 'Present reading cannot be less than previous reading');
      return;
    }

    const consumption = present - prev;
    let charge = 0;

    if (consumerData.serviceType === 'residential') {
      if (consumption <= 5) {
        charge = 62.50;
      } else {
        charge = 62.50 + ((consumption - 5) * 12.50);
      }
    } else {
      charge = calculateCommercialFee(consumption, consumerData.commercialFeeType);
    }

    let surchargeAmount = consumerData.includeSurcharge ? charge * 0.02 : 0;
    const overallTotalAmount = charge + surchargeAmount;

    setConsumerData(prevData => ({
      ...prevData,
      waterConsumption: consumption.toFixed(2),
      waterCharge: charge.toFixed(2),
      surcharge: surchargeAmount.toFixed(2),
      overallTotal: overallTotalAmount.toFixed(2)
    }));

    setReadingsCalculated(true);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!consumerData.consumerName || !consumerData.location || !consumerData.year || !consumerData.month) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      if (consumerData.consumerType === 'old' && !selectedConsumer) {
        Alert.alert('Error', 'Please select an existing consumer');
        return;
      }

      setCurrentStep(2);
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(1);
  };

  const handleSubmit = () => {
    if (!readingsCalculated) {
      Alert.alert('Error', 'Please calculate the readings first');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      Alert.alert('Success', 'Consumer payment record created successfully!');
      setIsSubmitting(false);

      // Reset form
      setConsumerData({
        consumerType: 'new',
        serviceType: 'residential',
        consumerName: '',
        location: '',
        year: '',
        month: '',
        wsin: '',
        status: '',
        previousReading: '',
        presentReading: '',
        waterConsumption: '',
        waterCharge: '',
        surcharge: '',
        includeSurcharge: false,
        overallTotal: '',
        commercialFeeType: 'latest'
      });
      setCurrentStep(1);
      setReadingsCalculated(false);
      setSelectedConsumer(null);
    }, 2000);
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Water Billing System</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        MUNICIPALITY OF LILOAN, SOUTHERN LEYTE
      </ThemedText>

      {/* Consumer Form */}
      <ThemedView style={styles.formContainer}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          {currentStep === 1 ? 'Consumer Information' : 'Payment Calculation'}
        </ThemedText>

        {currentStep === 1 ? (
          <>
            {/* Consumer Type */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Consumer Type *</ThemedText>
              <ThemedView style={styles.radioGroup}>
                <ThemedView style={styles.radioOption}>
                  <ThemedTextInput
                    type="radio"
                    checked={consumerData.consumerType === 'new'}
                    onPress={() => handleInputChange('consumerType', 'new')}
                  />
                  <ThemedText>New</ThemedText>
                </ThemedView>
                <ThemedView style={styles.radioOption}>
                  <ThemedTextInput
                    type="radio"
                    checked={consumerData.consumerType === 'old'}
                    onPress={() => handleInputChange('consumerType', 'old')}
                  />
                  <ThemedText>Old</ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>

            {/* Service Type */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Service Type *</ThemedText>
              <ThemedView style={styles.radioGroup}>
                <ThemedView style={styles.radioOption}>
                  <ThemedTextInput
                    type="radio"
                    checked={consumerData.serviceType === 'residential'}
                    onPress={() => handleInputChange('serviceType', 'residential')}
                  />
                  <ThemedText>Residential</ThemedText>
                </ThemedView>
                <ThemedView style={styles.radioOption}>
                  <ThemedTextInput
                    type="radio"
                    checked={consumerData.serviceType === 'commercial'}
                    onPress={() => handleInputChange('serviceType', 'commercial')}
                  />
                  <ThemedText>Commercial</ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>

            {/* Consumer Name */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Consumer Name *</ThemedText>
              <ThemedTextInput
                value={consumerData.consumerName}
                onChangeText={(text: string) => handleInputChange('consumerName', text)}
                placeholder={
                  consumerData.consumerType === 'old'
                    ? "Search consumer name..."
                    : "Enter consumer name"
                }
              />
            </ThemedView>

            {/* Location */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Location *</ThemedText>
              <ScrollView style={styles.pickerContainer}>
                {LOCATIONS.map((location, index) => (
                  <ThemedView key={index} style={styles.pickerOption}>
                    <ThemedTextInput
                      type="radio"
                      checked={consumerData.location === location}
                      onPress={() => handleInputChange('location', location)}
                    />
                    <ThemedText>{location}</ThemedText>
                  </ThemedView>
                ))}
              </ScrollView>
            </ThemedView>

            {/* Year and Month */}
            <ThemedView style={styles.row}>
              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.label}>Year *</ThemedText>
                <ScrollView style={styles.pickerContainer}>
                  {YEARS.map((year, index) => (
                    <ThemedView key={index} style={styles.pickerOption}>
                      <ThemedTextInput
                        type="radio"
                        checked={consumerData.year === year}
                        onPress={() => handleInputChange('year', year)}
                      />
                      <ThemedText>{year}</ThemedText>
                    </ThemedView>
                  ))}
                </ScrollView>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.label}>Month *</ThemedText>
                <ScrollView style={styles.pickerContainer}>
                  {MONTHS.map((month, index) => (
                    <ThemedView key={index} style={styles.pickerOption}>
                      <ThemedTextInput
                        type="radio"
                        checked={consumerData.month === month}
                        onPress={() => handleInputChange('month', month)}
                      />
                      <ThemedText>{month}</ThemedText>
                    </ThemedView>
                  ))}
                </ScrollView>
              </ThemedView>
            </ThemedView>

            {/* Next Button */}
            <ThemedView style={styles.buttonContainer}>
              <ThemedTextInput
                type="button"
                onPress={handleNextStep}
                title="Next"
              />
            </ThemedView>
          </>
        ) : (
          <>
            {/* Step 2: Payment Calculation */}
            <ThemedText type="subtitle">Payment Calculation</ThemedText>

            {/* Previous Reading */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Previous Reading (m³) *</ThemedText>
              <ThemedTextInput
                value={consumerData.previousReading}
                onChangeText={(text: string) => handleInputChange('previousReading', text)}
                placeholder="Enter previous reading"
                keyboardType="numeric"
              />
            </ThemedView>

            {/* Present Reading */}
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Present Reading (m³) *</ThemedText>
              <ThemedTextInput
                value={consumerData.presentReading}
                onChangeText={(text: string) => handleInputChange('presentReading', text)}
                placeholder="Enter present reading"
                keyboardType="numeric"
              />
            </ThemedView>

            {/* Commercial Fee Type */}
            {consumerData.serviceType === 'commercial' && (
              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.label}>Commercial Fee Type *</ThemedText>
                <ScrollView style={styles.pickerContainer}>
                  <ThemedView style={styles.pickerOption}>
                    <ThemedTextInput
                      type="radio"
                      checked={consumerData.commercialFeeType === 'latest'}
                      onPress={() => handleInputChange('commercialFeeType', 'latest')}
                    />
                    <ThemedText>Latest Fee</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.pickerOption}>
                    <ThemedTextInput
                      type="radio"
                      checked={consumerData.commercialFeeType === 'lastYear'}
                      onPress={() => handleInputChange('commercialFeeType', 'lastYear')}
                    />
                    <ThemedText>Last Year Fee</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.pickerOption}>
                    <ThemedTextInput
                      type="radio"
                      checked={consumerData.commercialFeeType === 'old'}
                      onPress={() => handleInputChange('commercialFeeType', 'old')}
                    />
                    <ThemedText>Old Fee</ThemedText>
                  </ThemedView>
                </ScrollView>
              </ThemedView>
            )}

            {/* Surcharge Checkbox */}
            <ThemedView style={styles.inputGroup}>
              <ThemedView style={styles.checkboxContainer}>
                <ThemedTextInput
                  type="checkbox"
                  checked={consumerData.includeSurcharge}
                  onPress={() => handleInputChange('includeSurcharge', !consumerData.includeSurcharge)}
                />
                <ThemedText style={styles.checkboxLabel}>Include 2% Surcharge</ThemedText>
              </ThemedView>
            </ThemedView>

            {/* Calculate Button */}
            <ThemedView style={styles.buttonContainer}>
              <ThemedTextInput
                type="button"
                onPress={handleCalculateReadings}
                title="Calculate"
              />
            </ThemedView>

            {/* Results */}
            <ThemedView style={styles.resultsContainer}>
              <ThemedView style={styles.resultRow}>
                <ThemedText>Water Consumption:</ThemedText>
                <ThemedText type="defaultSemiBold">{consumerData.waterConsumption} m³</ThemedText>
              </ThemedView>
              <ThemedView style={styles.resultRow}>
                <ThemedText>Water Charge:</ThemedText>
                <ThemedText type="defaultSemiBold">₱{consumerData.waterCharge}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.resultRow}>
                <ThemedText>Surcharge:</ThemedText>
                <ThemedText type="defaultSemiBold">₱{consumerData.surcharge}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.resultRow}>
                <ThemedText type="subtitle">Overall Total:</ThemedText>
                <ThemedText type="title">₱{consumerData.overallTotal}</ThemedText>
              </ThemedView>
            </ThemedView>

            {/* Action Buttons */}
            <ThemedView style={styles.buttonRow}>
              <ThemedTextInput
                type="button"
                onPress={handlePreviousStep}
                title="Previous"
              />
              <ThemedTextInput
                type="button"
                onPress={handleSubmit}
                title={isSubmitting ? 'Submitting...' : 'Submit Payment'}
                disabled={isSubmitting || !readingsCalculated}
              />
            </ThemedView>
          </>
        )}
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 2: Explore Records</ThemedText>
        <ThemedText>
          Check the Explore tab to view consumer records and billing history.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 16,
    fontWeight: '600',
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  formContainer: {
    gap: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontWeight: '600',
    fontSize: 16,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickerContainer: {
    maxHeight: 150,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  buttonContainer: {
    marginTop: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkboxLabel: {
    fontSize: 16,
  },
  resultsContainer: {
    gap: 12,
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});