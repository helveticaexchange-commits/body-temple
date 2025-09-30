#!/usr/bin/env python3
"""
Quick investigation of service name enrichment issue
"""

import requests
import json

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {'Content-Type': 'application/json', 'Accept': 'application/json'}

def investigate_service_enrichment():
    print("🔍 INVESTIGATING SERVICE NAME ENRICHMENT ISSUE")
    print("=" * 60)
    
    # Check what services/treatments are available
    print("1. Checking available treatments...")
    try:
        response = requests.get(f"{BASE_URL}/treatments", headers=HEADERS, timeout=30)
        if response.status_code == 200:
            treatments = response.json()
            print(f"   Found {len(treatments)} treatments")
            if treatments:
                sample_treatment = treatments[0]
                print(f"   Sample treatment: {sample_treatment}")
                print(f"   Treatment ID: {sample_treatment.get('id')}")
                print(f"   Treatment name: {sample_treatment.get('name')}")
        else:
            print(f"   Failed to get treatments: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")
    
    print()
    
    # Check admin services
    print("2. Checking admin services...")
    try:
        response = requests.get(f"{BASE_URL}/admin/services", headers=HEADERS, timeout=30)
        if response.status_code == 200:
            services = response.json()
            print(f"   Found {len(services)} admin services")
            if services:
                sample_service = services[0]
                print(f"   Sample service: {sample_service}")
                print(f"   Service ID: {sample_service.get('id')}")
                print(f"   Service name: {sample_service.get('name')}")
        else:
            print(f"   Failed to get admin services: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")
    
    print()
    
    # Check a sample booking to see what treatmentId it has
    print("3. Checking sample booking...")
    try:
        response = requests.get(f"{BASE_URL}/admin/bookings", headers=HEADERS, timeout=30)
        if response.status_code == 200:
            bookings = response.json()
            if bookings:
                sample_booking = bookings[0]
                print(f"   Sample booking treatmentId: {sample_booking.get('treatmentId')}")
                print(f"   Sample booking serviceName: {sample_booking.get('serviceName')}")
                print(f"   Sample booking treatmentName: {sample_booking.get('treatmentName')}")
        else:
            print(f"   Failed to get bookings: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")

if __name__ == "__main__":
    investigate_service_enrichment()