import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonText, IonButton, IonInput } from '@ionic/angular/standalone';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonText, IonLabel, IonItem, IonList, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButton, IonInput]
})
export class HomePage implements OnInit {
// Vendas do primeiro trimestre. Esses dados podem ser dinâmicos, vindo de um banco de dados ou API.
  public vendas_realizadas:Array<any> = [
    {mes: 'Janeiro', valor: 'R$ 1,500,00'},
    {mes: 'Fevereiro', valor: 'R$ 1,000,00'},
    {mes: 'Março', valor: 'R$ 1,200,00'}
  ];  

  // Vendas projetadas para o restante do ano, inicialmente vazias.
  public vendas_projetadas:Array<any> = [];

  // Meta anual de vendas
  public meta:string = 'R$ 20.000,00';

  // URL da API Gemini
  private apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  // API Key do Gemini for Goole Cloud API
  private apiKey = 'AIzaSyDUYCt26CQ7Zg2jJQPckE671U4ANImZr3s';

  constructor(
    public http: HttpClient
  ) { 
    
  }

  ngOnInit() {
    // Inicialmente, as vendas projetadas são iguais às vendas realizadas.
    this.vendas_projetadas = this.vendas_realizadas;
  }

  projetarVendas() {

    // Configuração dos headers para a requisição HTTP
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-goog-api-key': this.apiKey
    });
    
    // Corpo da requisição com o prompt para a IA
    const body = {
      contents: [
        {
          parts: [
            {
              text: "Retorne a projeção de vendas para cada os meses de abril até dezembro baseado na média de vendas do primeiro trimestre."
            },
            {
              text: `A soma de todos os meses tem que ser ${this.meta}.`
            },
            {
              text: "Vendas do primeiro trimestre: " + this.vendasRealizadas()
            }
          ]
        }
      ],
      generationConfig: 
      {
        thinkingConfig: 
        {
          thinkingBudget: 0
        },        
        responseMimeType: "application/json",
        responseSchema: 
        {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: 
            {
              mes: { type: "STRING" },
              valor: { type: "STRING" },
            },
            propertyOrdering: ["mes"]
          }
        }
      }
    };

    // Requisição POST para a API Gemini
    this.http.post(this.apiUrl, body, { headers: headers })
    .subscribe({
      next: (response:any) => {
        // Processa a resposta e atualiza as vendas projetadas
        if (response && response.candidates && response.candidates.length > 0) {
          const parts = response.candidates[0].content.parts;
          if (parts && parts.length > 0 && parts[0].text) {
            // Atualiza as vendas projetadas com os dados retornados pela IA
            this.vendas_projetadas = JSON.parse(parts[0].text);
          }
        }
      }
    });
  }  
  
  // Função para formatar as vendas realizadas em uma string
  vendasRealizadas():string
  {
    let retorno = '';
    this.vendas_realizadas.forEach((vendas:any) => {
      retorno += `${vendas.mes}: ${vendas.valor}. `;
    });
    return retorno;
  }
}
