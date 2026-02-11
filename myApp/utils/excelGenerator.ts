import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export interface ConsumerExcelData {
  wsin: string;
  consumerName: string;
  location: string;
  serviceType: string;
  consumerType: string;
  year: string;
  month: string;
  status: string;
  presentReading: string;
  previousReading: string;
  waterConsumption: string;
  waterCharge: string;
  surcharge: string;
  overallTotal: string;
  paymentStatus: string;
  officialReceipt: string;
  processedBy: string;
  createdAt: Date;
}

export class CSVGenerator {
  private data: ConsumerExcelData[] = [];

  addData(data: ConsumerExcelData) {
    this.data.push(data);
  }

  addMultipleData(dataArray: ConsumerExcelData[]) {
    this.data.push(...dataArray);
  }

  generateCSV(): string {
    const headers = [
      'WSIN',
      'Consumer Name',
      'Location',
      'Type',
      'Consumer Type',
      'Year',
      'Month',
      'Status',
      'Present Reading',
      'Previous Reading',
      'Consumption',
      'Water Charge',
      'Surcharge',
      'Overall Total',
      'Payment Status',
      'Official Receipt',
      'Processed By',
      'Created Date'
    ];

    const csvRows = [headers.join(',')];

    this.data.forEach(item => {
      const row = [
        item.wsin,
        `"${item.consumerName}"`,
        item.location,
        item.serviceType,
        item.consumerType,
        item.year,
        item.month,
        item.status,
        item.presentReading,
        item.previousReading,
        item.waterConsumption,
        `₱${item.waterCharge}`,
        `₱${item.surcharge}`,
        `₱${item.overallTotal}`,
        item.paymentStatus,
        item.officialReceipt,
        `"${item.processedBy}"`,
        item.createdAt.toLocaleDateString('en-PH')
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  async generateCSVFile(): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `WaterBilling_${timestamp}.csv`;
      const fileUri = `${FileSystem.cacheDirectory}${filename}`;

      const csvContent = this.generateCSV();
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8
      });

      console.log('CSV file saved to:', fileUri);
      return fileUri;
    } catch (error) {
      console.error('Error generating CSV file:', error);
      throw error;
    }
  }

  async shareCSV(fileUri: string) {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Share Water Billing Records',
          UTI: 'public.comma-separated-values-text'
        });
      } else {
        Alert.alert('Sharing not available', 'Sharing is not available on this device.');
      }
    } catch (error) {
      console.error('Error sharing file:', error);
      throw error;
    }
  }

  async saveAndShare(data: ConsumerExcelData | ConsumerExcelData[]) {
    try {
      if (Array.isArray(data)) {
        this.addMultipleData(data);
      } else {
        this.addData(data);
      }

      const fileUri = await this.generateCSVFile();
      await this.shareCSV(fileUri);
      
      return fileUri;
    } catch (error) {
      console.error('Error saving and sharing CSV:', error);
      throw error;
    }
  }
}

// Re-export the same utility functions
export { generateOfficialReceipt, getPaymentStatus };