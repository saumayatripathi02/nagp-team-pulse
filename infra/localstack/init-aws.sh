#!/bin/bash
set -e
export AWS_DEFAULT_REGION=ap-south-1

awslocal events create-event-bus --name teampulse-bus

awslocal dynamodb create-table --table-name analytics_aggregates \
  --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST

awslocal dynamodb create-table --table-name leaderboards \
  --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST

awslocal secretsmanager create-secret --name teampulse/jwt-secret --secret-string "dev-only-jwt-secret"
